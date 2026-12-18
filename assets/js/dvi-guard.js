/* Forensic DVI Workshop — Shared Progress Store, Sequential Lock, Faculty Override & Exit Guard */
(function(global){
  const STORAGE_KEY = 'dvi26_progress_v1';
  const STEPS = ['learn', 'test', 'dvi', 'surf3d', 'pink', 'hipxray', 'bridge', 'pubic'];
  const FACULTY_PINS = [
    'F101','F102','F103','F104','F105','F106','F107',
    'F108','F109','F110','F111','F112','F113','F114','FMT01','PATH02','PHARM03','2026'
  ];

  /* Session codes that open the Practice area for each session.
     Keep these in sync with SESSION_PASSCODES in workshop-data.js. */
  const SESSION_CODES = { '1': 'MOLAR26', '2': 'CANINE26' };
  const ACCESS_KEY = 'dvi26_practice_access';

  function defaultState(){
    return {
      completed: {},
      scores: {},
      lastStep: 'learn',
      facultyMode: false,
      facultyPin: '',
      updatedAt: null
    };
  }

  function loadProgress(){
    try{
      const raw = localStorage.getItem(STORAGE_KEY);
      if(!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        completed: Object.assign({}, parsed.completed || {}),
        scores: Object.assign({}, parsed.scores || {})
      });
    }catch(e){
      return defaultState();
    }
  }

  function syncSupabase(state){
    if(global.DVI_SUPABASE_SYNC && typeof global.DVI_SUPABASE_SYNC === 'function'){
      try{ global.DVI_SUPABASE_SYNC(state); }catch(e){}
    }
  }

  function saveProgress(patch){
    const cur = loadProgress();
    const next = Object.assign({}, cur, patch || {});
    if(patch && patch.completed) next.completed = Object.assign({}, cur.completed, patch.completed);
    if(patch && patch.scores) next.scores = Object.assign({}, cur.scores, patch.scores);
    next.updatedAt = new Date().toISOString();
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }catch(e){}
    syncSupabase(next);
    return next;
  }

  function markStepComplete(step, scoreMeta){
    const cur = loadProgress();
    cur.completed[step] = true;
    if(scoreMeta !== undefined) cur.scores[step] = scoreMeta;
    const idx = STEPS.indexOf(step);
    cur.lastStep = (idx >= 0 && idx < STEPS.length - 1) ? STEPS[idx + 1] : step;
    return saveProgress(cur);
  }

  function getCompletedCount(){
    const st = loadProgress();
    return STEPS.filter(s => !!st.completed[s]).length;
  }

  function isPracticeComplete(){
    const st = loadProgress();
    if(st.facultyMode) return true;
    return STEPS.every(s => !!st.completed[s]);
  }

  function isStepUnlocked(step){
    const st = loadProgress();
    if(st.facultyMode) return true;
    const idx = STEPS.indexOf(step);
    if(idx <= 0) return true;
    if(st.completed[step]) return true;
    return !!st.completed[STEPS[idx - 1]];
  }

  function verifyFacultyPin(pin){
    const p = String(pin || '').trim().toUpperCase();
    if(FACULTY_PINS.includes(p)){
      saveProgress({ facultyMode: true, facultyPin: p });
      return { ok: true, pin: p, role: p === '2026' ? 'Coordinator' : 'Station Faculty' };
    }
    return { ok: false, error: 'Invalid PIN.' };
  }

  function exitFacultyMode(){
    return saveProgress({ facultyMode: false, facultyPin: '' });
  }

  function resetAllProgress(){
    const fresh = defaultState();
    try{ localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh)); }catch(e){}
    return fresh;
  }

  /* ===== Practice Session-Code Gate ===== */
  function getPracticeAccess(){
    const st = loadProgress();
    if(st.facultyMode) return { session: 0, faculty: true };
    try{
      const a = JSON.parse(localStorage.getItem(ACCESS_KEY) || 'null');
      if(a && SESSION_CODES[String(a.session)]) return a;
    }catch(e){}
    return null;
  }

  function verifySessionCode(code){
    const c = String(code || '').trim().toUpperCase();
    if(!c) return 0;
    const hit = Object.keys(SESSION_CODES).find(k => SESSION_CODES[k] === c);
    return hit ? Number(hit) : 0;
  }

  function mountPracticeGate(opts){
    if(getPracticeAccess()) return false;
    function build(){
      if(document.getElementById('dviPracticeGate')) return;
      const ov = document.createElement('div');
      ov.id = 'dviPracticeGate';
      ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(7,13,22,.97);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
      ov.innerHTML = `
        <div style="max-width:400px;width:100%;background:#111c2d;border:1px solid rgba(148,178,214,.28);border-radius:16px;padding:24px;box-shadow:0 24px 60px rgba(0,0,0,.55);text-align:center">
          <div style="font-size:38px;margin-bottom:8px">🔑</div>
          <div style="font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#5eead4;margin-bottom:4px">Forensic DVI Workshop</div>
          <h2 style="margin:0 0 8px;font-size:20px;color:#fff">Enter Session Code</h2>
          <p style="margin:0 0 16px;font-size:13.5px;color:#94a3b8;line-height:1.5">Practice opens with the code announced by your room faculty for your session.</p>
          <div style="display:flex;gap:8px">
            <input id="dviGateCode" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Session code" style="flex:1;padding:11px 12px;border-radius:9px;border:1px solid rgba(148,178,214,.3);background:#0b131e;color:#fff;font-size:15px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;min-width:0">
            <button id="dviGateBtn" style="padding:11px 16px;border-radius:9px;border:none;background:#2563eb;color:#fff;font-weight:750;font-size:14px;cursor:pointer">Unlock</button>
          </div>
          <div id="dviGateErr" style="color:#f87171;font-size:12.5px;margin-top:8px;min-height:16px"></div>
        </div>`;
      document.body.appendChild(ov);
      const input = document.getElementById('dviGateCode');
      function submit(){
        const val = input.value;
        const sess = verifySessionCode(val);
        if(sess){
          try{ localStorage.setItem(ACCESS_KEY, JSON.stringify({ session: sess, at: new Date().toISOString() })); }catch(e){}
          ov.remove();
          if(opts && typeof opts.onUnlock === 'function') opts.onUnlock({ session: sess });
          return;
        }
        /* Faculty PINs also pass the gate (coordinator, room and station faculty) */
        const fac = verifyFacultyPin(val);
        if(fac.ok){
          ov.remove();
          location.reload();
          return;
        }
        document.getElementById('dviGateErr').textContent = 'Invalid session code. Ask your room faculty.';
      }
      document.getElementById('dviGateBtn').addEventListener('click', submit);
      input.addEventListener('keydown', e => { if(e.key === 'Enter') submit(); });
      setTimeout(function(){ try{ input.focus(); }catch(e){} }, 50);
    }
    if(document.body) build(); else document.addEventListener('DOMContentLoaded', build);
    return true;
  }

  /* ===== Direct-URL Lock Overlay (Zero PIN format hints) ===== */
  function mountLockOverlay(opts){
    if(isPracticeComplete()) return false;
    const modName = (opts && opts.moduleName) || 'This Module';
    const done = getCompletedCount();
    const total = STEPS.length;

    const ov = document.createElement('div');
    ov.id = 'dviLockOverlay';
    ov.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(7,13,22,.96);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#eaf1fb';
    ov.innerHTML = `
      <div style="max-width:440px;width:100%;background:#111c2d;border:1px solid rgba(148,178,214,.28);border-radius:16px;padding:24px;box-shadow:0 24px 60px rgba(0,0,0,.55);text-align:center">
        <div style="font-size:38px;margin-bottom:8px">🔒</div>
        <div style="font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#f59e0b;margin-bottom:4px">Practice Prerequisite Required</div>
        <h2 style="margin:0 0 8px;font-size:20px;color:#fff">${modName} is Locked</h2>
        <p style="margin:0 0 14px;font-size:13.5px;color:#94a3b8;line-height:1.5">
          Complete all <b>${total} Practice steps</b> first (currently <b>${done} / ${total}</b> completed) to unlock this module.
        </p>
        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:16px">
          <a href="trainer.html" style="display:block;text-decoration:none;background:#2563eb;color:#fff;font-weight:750;padding:11px 16px;border-radius:10px;font-size:14px">
            ▶ Go to Practice (${done}/${total} Done)
          </a>
          <a href="index.html" style="display:block;text-decoration:none;background:rgba(148,163,184,.14);color:#cbd5e1;font-weight:650;padding:9px 14px;border-radius:10px;font-size:13px">
            ← Back to Workshop Portal
          </a>
        </div>
        <div style="border-top:1px solid rgba(148,178,214,.18);padding-top:14px;text-align:left">
          <div style="font-size:12px;font-weight:750;color:#5eead4;margin-bottom:6px">Authorized Override</div>
          <div style="display:flex;gap:8px">
            <input id="dviLockPin" type="password" inputmode="text" autocomplete="off" placeholder="Enter PIN" style="flex:1;padding:9px 11px;border-radius:8px;border:1px solid rgba(148,178,214,.3);background:#0b131e;color:#fff;font-size:13px">
            <button id="dviLockBtn" style="padding:9px 14px;border-radius:8px;border:none;background:#0d9488;color:#fff;font-weight:750;font-size:13px;cursor:pointer">Unlock</button>
          </div>
          <div id="dviLockErr" style="color:#f87171;font-size:12px;margin-top:6px;min-height:16px"></div>
        </div>
      </div>
    `;
    document.body.appendChild(ov);

    function tryPin(){
      const val = document.getElementById('dviLockPin').value;
      const res = verifyFacultyPin(val);
      if(res.ok){
        ov.remove();
        if(opts && typeof opts.onUnlock === 'function') opts.onUnlock(res);
        else location.reload();
      }else{
        document.getElementById('dviLockErr').textContent = res.error;
      }
    }
    document.getElementById('dviLockBtn').addEventListener('click', tryPin);
    document.getElementById('dviLockPin').addEventListener('keydown', e => { if(e.key === 'Enter') tryPin(); });
    return true;
  }

  /* ===== Accidental Exit & Android Back-Button Guard ===== */
  let bypassExitOnce = false;
  function allowExitOnce(){ bypassExitOnce = true; setTimeout(()=>{ bypassExitOnce = false; }, 1500); }

  function installExitGuard(opts){
    const label = (opts && opts.label) || 'this module';
    global.addEventListener('beforeunload', function(e){
      if(bypassExitOnce || isPracticeComplete()) return;
      e.preventDefault();
      e.returnValue = '';
    });
    try{ history.pushState({ dviGuard: true }, '', location.href); }catch(e){}

    let modalEl = null;
    function showLeaveModal(){
      if(modalEl) return;
      modalEl = document.createElement('div');
      modalEl.style.cssText = 'position:fixed;inset:0;z-index:99998;background:rgba(7,13,22,.82);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:20px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#eaf1fb';
      modalEl.innerHTML = `
        <div style="max-width:380px;width:100%;background:#111c2d;border:1px solid rgba(148,178,214,.3);border-radius:14px;padding:20px;box-shadow:0 20px 50px rgba(0,0,0,.55)">
          <div style="font-size:16px;font-weight:800;margin-bottom:6px;color:#fff">Leave ${label}?</div>
          <p style="margin:0 0 16px;font-size:13.5px;color:#94a3b8;line-height:1.45">
            Your progress up to your last completed step is saved automatically on this device.
          </p>
          <div style="display:flex;gap:8px;justify-content:flex-end">
            <button id="dviStayBtn" style="padding:9px 14px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:750;font-size:13px;cursor:pointer">Stay Here</button>
            <button id="dviLeaveBtn" style="padding:9px 14px;border-radius:8px;border:1px solid rgba(248,113,113,.45);background:rgba(248,113,113,.12);color:#fca5a5;font-weight:700;font-size:13px;cursor:pointer">Leave Anyway</button>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);
      document.getElementById('dviStayBtn').onclick = function(){
        modalEl.remove(); modalEl = null;
        try{ history.pushState({ dviGuard: true }, '', location.href); }catch(e){}
      };
      document.getElementById('dviLeaveBtn').onclick = function(){
        bypassExitOnce = true;
        modalEl.remove(); modalEl = null;
        location.href = 'index.html';
      };
    }

    function onPop(){
      if(bypassExitOnce) return;
      if(isPracticeComplete()){
        /* Practice finished: stop trapping back-swipe and step past the guard entry */
        global.removeEventListener('popstate', onPop);
        history.back();
        return;
      }
      showLeaveModal();
    }
    global.addEventListener('popstate', onPop);
  }


  /* Prevent accidental hardware Back button & pull-to-refresh on mobile */
  function installBackGuard(label){
    try{
      document.documentElement.style.overscrollBehaviorY = 'contain';
      document.body.style.overscrollBehaviorY = 'contain';
      history.pushState({ dviGuard: 1 }, '', location.href);
      window.addEventListener('popstate', function(){
        if(_allowExit) return;
        const leave = confirm('Leave ' + (label || 'this session') + '? Your progress is saved locally, but stay on this page to continue.');
        if(leave){
          _allowExit = true;
          history.back();
        }else{
          history.pushState({ dviGuard: 1 }, '', location.href);
        }
      });
    }catch(e){}
  }

  global.DVI_GUARD = {
    STORAGE_KEY,
    STEPS,
    FACULTY_PINS,
    loadProgress,
    saveProgress,
    markStepComplete,
    getCompletedCount,
    isPracticeComplete,
    isStepUnlocked,
    verifyFacultyPin,
    exitFacultyMode,
    resetAllProgress,
    getPracticeAccess,
    verifySessionCode,
    mountPracticeGate,
    mountLockOverlay,
    installExitGuard,
    allowExitOnce
  };
})(window);
