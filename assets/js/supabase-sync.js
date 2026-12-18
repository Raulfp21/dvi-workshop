/* Lightweight Zero-Dependency Supabase REST Sync (Workshop + Practice) */
(function(global){
  function cfg(){
    const c = global.DVI_SUPABASE_CONFIG || {};
    const url = String(c.url || '').trim().replace(/\/+$/, '');
    const key = String(c.anonKey || '').trim();
    return (url && key) ? { url, key } : null;
  }

  function isConfigured(){ return !!cfg(); }

  function headers(c, extra){
    const h = { 'apikey': c.key, 'Content-Type': 'application/json' };
    /* Legacy anon keys are JWTs (start with "eyJ") and go on Authorization too.
       New publishable keys (sb_publishable_...) are NOT JWTs and must be sent on
       the apikey header only, or Supabase rejects the request with "Invalid JWT". */
    if(/^eyJ/.test(c.key)) h['Authorization'] = 'Bearer ' + c.key;
    return Object.assign(h, extra || {});
  }

  /* Turn a failed response into a short, readable reason (PostgREST sends JSON with code/message) */
  async function errText(res){
    let extra = '';
    try{
      const t = await res.text();
      try{ const j = JSON.parse(t); extra = [j.code, j.message || j.error_description || j.msg].filter(Boolean).join(': '); }
      catch(e){ extra = t.slice(0, 140); }
    }catch(e){}
    return 'HTTP ' + res.status + (extra ? ' - ' + extra : '');
  }

  function getDeviceId(){
    try{
      let id = localStorage.getItem('dvi26_dev_id');
      if(!id){
        id = 'dev_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
        localStorage.setItem('dvi26_dev_id', id);
      }
      return id;
    }catch(e){ return 'dev_unknown'; }
  }

  /* 1. Sync Live Workshop State -> dvi_submissions */
  let _wTimer = null;
  global.DVI_SUPABASE_WORKSHOP_SYNC = function(st, score){
    const c = cfg();
    if(!c || !st) return;
    clearTimeout(_wTimer);
    _wTimer = setTimeout(function(){
      const room = st.station <= 4 ? 1 : (st.station <= 8 ? 2 : 3);
      const rollClean = String(st.roll || getDeviceId()).trim().toUpperCase().replace(/\s+/g,'_');
      const rowId = `S${st.session}_ST${String(st.station).padStart(2,'0')}_${st.group}_${rollClean}`;
      const payload = {
        id: rowId,
        session: st.session,
        room: room,
        station: st.station,
        subgroup: st.group,
        student_name: st.name || '',
        roll: st.roll || '',
        stream: st.stream || '',
        charted_count: Object.keys(st.chart || {}).length,
        pink_pct: score ? score.ch : 0,
        dna_tooth: st.dna != null ? String(st.dna) : '',
        am_choice: st.am || '',
        dvi_done: !!st.dviDone,
        dvi_score: score ? score.tot : 0,
        mixed_age: (st.mix && st.mix.estAge) ? String(st.mix.estAge) : '',
        adult_age: (st.adult && st.adult.estAge) ? String(st.adult.estAge) : '',
        faculty_signed: !!(st.fac && st.fac.signed),
        state_json: st,
        updated_at: new Date().toISOString()
      };
      fetch(c.url + '/rest/v1/dvi_submissions?on_conflict=id', {
        method: 'POST',
        headers: headers(c, { 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify(payload)
      }).catch(function(){});
    }, 600);
  };

  /* 2. Sync Practice Progress -> dvi_practice */
  let _pTimer = null;
  global.DVI_SUPABASE_SYNC = function(prog){
    const c = cfg();
    if(!c || !prog) return;
    clearTimeout(_pTimer);
    _pTimer = setTimeout(function(){
      let student = { name: '', roll: '', stream: '' };
      try{ student = JSON.parse(localStorage.getItem('dvi26_practice_student') || '{}'); }catch(e){}
      const steps = ['learn','test','dvi','surf3d','pink','hipxray','bridge','pubic'];
      const doneList = steps.filter(s => prog.completed && prog.completed[s]);
      const id = (student.roll ? String(student.roll).trim().toUpperCase().replace(/\s+/g,'_') : getDeviceId());
      const payload = {
        id: id,
        student_name: student.name || 'Unnamed Student',
        roll: student.roll || id,
        stream: student.stream || '',
        completed_count: doneList.length,
        total_steps: steps.length,
        completed_steps: doneList.join(','),
        last_step: prog.lastStep || 'learn',
        updated_at: new Date().toISOString()
      };
      fetch(c.url + '/rest/v1/dvi_practice?on_conflict=id', {
        method: 'POST',
        headers: headers(c, { 'Prefer': 'resolution=merge-duplicates,return=minimal' }),
        body: JSON.stringify(payload)
      }).catch(function(){});
    }, 600);
  };

  /* 3. Fetch live rows for faculty.html */
  async function fetchWorkshopRows(session, stations){
    const c = cfg();
    if(!c) return { ok: false, offline: true, rows: [] };
    try{
      let q = `${c.url}/rest/v1/dvi_submissions?session=eq.${session}&order=station.asc,subgroup.asc,updated_at.desc&limit=500`;
      if(Array.isArray(stations) && stations.length){
        q += `&station=in.(${stations.join(',')})`;
      }
      const res = await fetch(q, { headers: headers(c) });
      if(!res.ok) return { ok: false, error: await errText(res), rows: [] };
      const rows = await res.json();
      return { ok: true, rows: Array.isArray(rows) ? rows : [] };
    }catch(e){
      return { ok: false, error: 'Network error: ' + String(e), rows: [] };
    }
  }

  async function fetchPracticeRows(){
    const c = cfg();
    if(!c) return { ok: false, offline: true, rows: [] };
    try{
      const q = `${c.url}/rest/v1/dvi_practice?order=completed_count.desc,updated_at.desc&limit=500`;
      const res = await fetch(q, { headers: headers(c) });
      if(!res.ok) return { ok: false, error: await errText(res), rows: [] };
      const rows = await res.json();
      /* hide the connection-test row (id starts with an underscore) */
      return { ok: true, rows: (Array.isArray(rows) ? rows : []).filter(r => !String((r && r.id) || '').startsWith('_')) };
    }catch(e){
      return { ok: false, error: 'Network error: ' + String(e), rows: [] };
    }
  }

  /* Generic REST call, used by supabase-test.html */
  async function rest(method, path, body, extraHeaders){
    const c = cfg();
    if(!c) return { ok: false, status: 0, text: 'Supabase URL / key not set in supabase-config.js' };
    try{
      const res = await fetch(c.url + '/rest/v1/' + path, {
        method: method,
        headers: headers(c, extraHeaders),
        body: body ? JSON.stringify(body) : undefined
      });
      return { ok: res.ok, status: res.status, text: res.ok ? await res.text() : await errText(res) };
    }catch(e){
      return { ok: false, status: 0, text: 'Network error: ' + String(e) };
    }
  }

  global.DVI_SUPA = { isConfigured, fetchWorkshopRows, fetchPracticeRows, rest };
})(window);
