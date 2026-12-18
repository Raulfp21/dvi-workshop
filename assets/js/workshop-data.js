/* Forensic DVI Workshop — Shared Data & Scoring Engine (2 Sessions x 14 Stations x 3-3-4 Subgroups, 32-Tooth Section 600) */
(function(global){
  const UP  = [18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28];
  const LOW = [48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38];
  const ALL32 = UP.concat(LOW);
  const MOL32 = [16,17,26,27,36,37,46,47];

  const CODES = {
    mis:['Missing ante-mortem (healed socket)',0],
    pmo:['Missing post-mortem (open socket)',0],
    pex:['Post-mortem extraction (DNA)',0],
    tcf:['Tooth-coloured filling',1],
    crp:['Porcelain/ceramic/zirconia crown',1],
    ven:['Veneer',1],
    amf:['Amalgam filling',2],
    crm:['Metallic/gold crown',2],
    rct:['Root canal treatment',2],
    imp:['Implant',2],
    car:['Caries',3],
    frx:['Crown/root fracture',3],
    ano:['Anomaly/impaction',3],
    vig:['Virgin, intact',4]
  };
  const COL = ['#111827','#2563EB','#DC2626','#16A34A','#9ca3af'];
  const GR = [
    [0,'Black · missing'],
    [1,'Blue · tooth-coloured'],
    [2,'Red · metallic/endo'],
    [3,'Green · pathology'],
    [4,'Unmarked · sound']
  ];
  const TOOTHN = {1:'Central Incisor',2:'Lateral Incisor',3:'Canine',4:'First Premolar',5:'Second Premolar',6:'First Molar',7:'Second Molar',8:'Third Molar'};
  const FDIQ = {1:'Upper Right',2:'Upper Left',3:'Lower Left',4:'Lower Right'};
  const fdiName = t => FDIQ[String(t)[0]] + ' ' + TOOTHN[String(t)[1]];
  const SURF = {
    M:'Mesial — toward midline',
    O:'Occlusal / incisal — biting surface',
    D:'Distal — away from midline',
    V:'Vestibular — cheek side',
    L:'Lingual — tongue side'
  };

  function parseChart32(s){
    const o = {};
    ALL32.forEach(t => o[t] = {c:['vig'], s:[]});
    String(s || '').split(';').filter(Boolean).forEach(p => {
      const parts = p.trim().split(/\s+/);
      const a = parts[0], b = parts[1], c = parts[2];
      if(a && b) o[a] = {c: b.split('+'), s: c ? c.split('') : []};
    });
    return o;
  }

  /* 24 Unique DVI OPG Cases: 01-12 for Session 1, 13-24 for Session 2.
     Replace pmDesc, chartStr, and drop matching JPEGs into assets/pm/opg01.jpg ... opg24.jpg
     and assets/am/am01.jpg ... am24.jpg. */
  const BASE_PATTERNS = [
    /* OPG-01 (103.jpg) */
    { pmDesc:'OPG-01: Extensive bilateral posterior edentulism. Maxillary right posterior teeth (18–14), upper left 24/27/28, and mandibular posteriors (48, 47, 45, 44, 35–38) are missing ante-mortem. Upper left 25 and 26 carry radiopaque crowns/bridge (crp). Tooth 46 is an isolated tilted molar. Remaining anteriors are intact.',
      chartStr:'18 mis;17 mis;16 mis;15 mis;14 mis;24 mis;25 crp;26 crp;27 mis;28 mis;48 mis;47 mis;45 mis;44 mis;35 mis;36 mis;37 mis;38 mis', dna:46, age:58, sex:'M', info:'Retired driver. Extensive posterior extractions; upper left bridge (25–26).' },
    /* OPG-02 (100.jpg) */
    { pmDesc:'OPG-02: Mostly complete adult dentition. Lower left central incisor (31) shows a radiopaque root/canal post restoration (rct). Both mandibular third molars (38, 48) are mesioangularly impacted (ano). Upper third molars (18, 28) are missing ante-mortem. All remaining teeth are virgin intact.',
      chartStr:'18 mis;28 mis;31 rct;38 ano;48 ano', dna:36, age:29, sex:'M', info:'Technician. Endodontic post on 31; impacted lower wisdom teeth.' },
    /* OPG-03 (Screenshot_20261217_162450_Drive_2.jpg) */
    { pmDesc:'OPG-03: Maxillary lateral incisors (12, 22) show root canal treatment with full porcelain crowns (rct+crp). Lower right first molar (46) and lower left 35, 36 are missing ante-mortem. Lower right second molar (47) has an occlusal amalgam filling (amf O). Incidental metallic nose stud visible over right nasal cavity.',
      chartStr:'12 rct+crp;22 rct+crp;46 mis;47 amf O;35 mis;36 mis', dna:37, age:39, sex:'F', info:'Teacher. Upper lateral crowns placed 2019; lower molars extracted; nose piercing.' },
    /* OPG-04 (1.jpg) */
    { pmDesc:'OPG-04: Nearly complete intact adult dentition. Lower right third molar (48) is mesioangularly impacted (ano). Upper third molars (18, 28) and lower left third molar (38) are missing ante-mortem. All other teeth are sound and virgin intact.',
      chartStr:'18 mis;28 mis;38 mis;48 ano', dna:46, age:26, sex:'M', info:'Graduate student. Impacted 48; no dental restorations on record.' },
    /* OPG-05 (AJGP-09-2020-Fig-3-1.jpg) */
    { pmDesc:'OPG-05: Multiple endodontic and restorative markers. Tooth 16 shows root canal treatment with radiopaque amalgam restoration (rct+amf). Tooth 17 has an occlusal amalgam filling (amf O). Tooth 12 shows root canal treatment (rct). Teeth 26 and 36 show root canal treatment with radiopaque coronal restorations (rct+amf). Remaining teeth are virgin.',
      chartStr:'16 rct+amf;17 amf O;12 rct;26 rct+amf;36 rct+amf', dna:46, age:44, sex:'M', info:'Accountant. Multiple root canals (12, 16, 26, 36) and amalgam restorations.' },
    /* OPG-06 (IMG-20261217-WA0014.jpg) */
    { pmDesc:'OPG-06: Lower right third molar (48) is horizontally impacted (ano). Upper left lateral incisor (22) and lower left canine (33) show root canal treatment with radiopaque crowns (rct+crp). Upper third molars (18, 28) are missing ante-mortem. Remaining teeth are virgin intact.',
      chartStr:'18 mis;28 mis;22 rct+crp;33 rct+crp;48 ano', dna:36, age:40, sex:'M', info:'Engineer. Horizontally impacted 48; RCT + crowns on 22 and 33.' },
    /* OPG-07 (IMG-20261217-WA0008.jpg) */
    { pmDesc:'OPG-07: Clean full permanent dentition with two high-contrast lower-arch markers: lower right first molar (46) is missing ante-mortem with healed bone (mis), and lower left first molar (36) has completed root canal treatment with a full radiopaque crown (rct+crp). All other teeth are virgin intact.',
      chartStr:'46 mis;36 rct+crp', dna:37, age:36, sex:'M', info:'Pharmacist. Lower right 46 extracted; RCT + crown on 36.' },
    /* OPG-08 (suresh_PX.jpg) */
    { pmDesc:'OPG-08: Lower right first molar (46) shows root canal treatment with a radiopaque full crown (rct+crp). Upper third molars (18, 28) are missing ante-mortem. All remaining teeth are present and virgin intact.',
      chartStr:'18 mis;28 mis;46 rct+crp', dna:36, age:48, sex:'M', info:'Business owner. RCT + crown on 46; remaining dentition intact.' },
    /* OPG-09 (106(1).jpg) */
    { pmDesc:'OPG-09: Severe bilateral lower posterior edentulism (48, 47, 46, 45 and 35, 36, 37, 38 missing ante-mortem). Upper arch shows missing premolars/molars at 15, 14, 25, and 26 (mis). Remaining anterior teeth and upper molars are present.',
      chartStr:'15 mis;14 mis;25 mis;26 mis;48 mis;47 mis;46 mis;45 mis;35 mis;36 mis;37 mis;38 mis', dna:33, age:61, sex:'M', info:'Farmer. Long-standing bilateral lower posterior tooth loss.' },
    /* OPG-10 (107.jpg) */
    { pmDesc:'OPG-10: Lower left second molar (37) is missing ante-mortem (mis), with mesially tilted 38 carrying an occlusal amalgam filling (amf O). Lower left first molar (36) shows gross caries / retained root (car). Upper right premolars (15, 14) are missing ante-mortem (mis). Remaining teeth are intact.',
      chartStr:'15 mis;14 mis;36 car;37 mis;38 amf O', dna:46, age:37, sex:'M', info:'Contractor. Missing 37 and upper right premolars; occlusal filling on 38.' },
    /* OPG-11 (111.jpg) */
    { pmDesc:'OPG-11: Complete 32-tooth permanent dentition with bilateral lower first molar pathology: tooth 36 shows gross caries with periapical radiolucency (car) and tooth 46 shows occlusal caries (car). Small incidental nose stud visible on left. All other teeth are virgin intact.',
      chartStr:'36 car;46 car', dna:37, age:26, sex:'F', info:'Nurse. Complete 32-tooth arch with untreated lower first molar caries.' },
    /* OPG-12 (1018.JPG) */
    { pmDesc:'OPG-12: High-uniqueness markers: threaded metallic dental implant replacing upper right first molar (16 imp), root canal treatment with full crown on upper left first molar (26 rct+crp), and occlusal amalgam filling on lower right first molar (46 amf O). Upper 18, 28 are unerupted/impacted (ano); lower 38, 48 are missing (mis).',
      chartStr:'16 imp;26 rct+crp;46 amf O;18 ano;28 ano;38 mis;48 mis', dna:36, age:45, sex:'M', info:'Architect. Upper right dental implant (16); RCT + crown (26); amalgam (46).' }
  ];

  /* Build 24 DVI cases (Session 1: 01-12, Session 2: 13-24 with distinct IDs & slightly varied S2 charts/records) */
  const S2_EXTRA = [
    '16 amf O;26 amf O;46 mis;36 mis',
    '11 rct+crp;21 rct+crp;38 mis;48 mis',
    '46 imp;36 imp;18 mis;28 mis',
    '17 crm;37 crm;47 tcf O',
    '14 mis;24 mis;34 mis;44 mis;18 ano;28 ano',
    '36 rct+crp;46 amf MOD;15 tcf O',
    '26 rct+crp;37 amf O;48 pmo',
    '12 mis;22 mis;36 tcf MO;46 tcf O',
    '16 mis;17 mis;26 mis;27 mis;36 mis;46 mis',
    '31 frx;41 frx;16 amf MOD;26 amf O',
    '38 ano;48 ano;16 crp;26 tcf O',
    '47 imp;36 rct;18 mis'
  ];

  const DVI_CASES = [];
  const AM_POOL = [];
  for(let i=0;i<24;i++){
    const sess = i < 12 ? 1 : 2;
    const num = String(i+1).padStart(2,'0');
    const base = BASE_PATTERNS[i % 12];
    const chartStr = sess === 1 ? base.chartStr : S2_EXTRA[i - 12];
    const pmDesc = sess === 1
      ? base.pmDesc
      : `Session 2 full-dentition OPG (OPG-${num}). Key findings: ${chartStr.replace(/;/g, ', ')}. All remaining teeth are present and virgin intact.`;
    const amId = `AM-${num}`;
    /* Case 12 (Session 1) & Case 24 (Session 2) can be unmatched or matched cleanly; keep 1:1 clean match for all 12 per session */
    const pmId = `PM-S${sess}-${num}`;
    DVI_CASES.push({
      idx: i,
      session: sess,
      opgNum: num,
      pmId: pmId,
      imgPath: `assets/pm/opg${num}.jpg`,
      pmDesc: pmDesc,
      chartStr: chartStr,
      tr: parseChart32(chartStr),
      dna: base.dna,
      am: amId
    });
    AM_POOL.push({
      idx: i,
      session: sess,
      id: amId,
      imgPath: `assets/am/am${num}.jpg`,
      age: base.age + (sess === 2 ? 2 : 0),
      sex: base.sex,
      lastDate: sess === 1 ? '2023-08-14' : '2024-02-19',
      info: sess === 1 ? base.info : `Session 2 ante-mortem dental record (${amId}).`,
      chartStr: chartStr.replace(/;?\d+\s+pmo/g,'').replace(/;?\d+\s+frx/g,''),
      summary: chartStr ? chartStr.replace(/;/g, '; ') + '; rest vig' : 'All 32 teeth vig',
      tr: parseChart32(chartStr)
    });
  }

  /* 14 Stations (F101 - F114) with dedicated Mixed/Adolescent & Adult Age cases */
  const MIX_KEYS = [
    /* Room 1 (FMT Demo · St 1-3): 11Y Female mixed dentition */
    {sex:'F',trueAge:11.0,tol:1.2,hint:'11Y Female mixed dentition: incisors closed (H); canine/premolars Stage F-G; 37 early root (E-F); 3rd molars absent.',key:{31:'H',32:'H',33:'G',34:'F',35:'F',36:'H',37:'F'}},
    {sex:'F',trueAge:11.0,tol:1.2,hint:'11Y Female mixed dentition: incisors closed (H); canine/premolars Stage F-G; 37 early root (E-F); 3rd molars absent.',key:{31:'H',32:'H',33:'G',34:'F',35:'F',36:'H',37:'F'}},
    {sex:'F',trueAge:11.0,tol:1.2,hint:'11Y Female mixed dentition: incisors closed (H); canine/premolars Stage F-G; 37 early root (E-F); 3rd molars absent.',key:{31:'H',32:'H',33:'G',34:'F',35:'F',36:'H',37:'F'}},
    /* Room 2 (Pathology Demo · St 4-6): ~7.5Y Early Mixed dentition */
    {sex:'M',trueAge:7.5,tol:1.2,hint:'Early mixed dentition (~7.5Y): 36 roots forming (F); deciduous molars retained over premolar buds (D); 37 crown forming (C-D).',key:{31:'G',32:'F',33:'D',34:'D',35:'C',36:'F',37:'C'}},
    {sex:'M',trueAge:7.5,tol:1.2,hint:'Early mixed dentition (~7.5Y): 36 roots forming (F); deciduous molars retained over premolar buds (D); 37 crown forming (C-D).',key:{31:'G',32:'F',33:'D',34:'D',35:'C',36:'F',37:'C'}},
    {sex:'M',trueAge:7.5,tol:1.2,hint:'Early mixed dentition (~7.5Y): 36 roots forming (F); deciduous molars retained over premolar buds (D); 37 crown forming (C-D).',key:{31:'G',32:'F',33:'D',34:'D',35:'C',36:'F',37:'C'}},
    /* Room 3 (Pharmacology · St 7-14): ~12.5Y Adolescent dentition (3rd molars in crypts) */
    {sex:'M',trueAge:12.5,tol:1.2,hint:'Adolescent dentition (~12.5Y): 31-36 closed/nearly closed (G-H); 37 roots 2/3 formed (G); 3rd molars unerupted in crypts.',key:{31:'H',32:'H',33:'H',34:'G',35:'G',36:'H',37:'G'}},
    {sex:'M',trueAge:12.5,tol:1.2,hint:'Adolescent dentition (~12.5Y): 31-36 closed/nearly closed (G-H); 37 roots 2/3 formed (G); 3rd molars unerupted in crypts.',key:{31:'H',32:'H',33:'H',34:'G',35:'G',36:'H',37:'G'}},
    {sex:'M',trueAge:12.5,tol:1.2,hint:'Adolescent dentition (~12.5Y): 31-36 closed/nearly closed (G-H); 37 roots 2/3 formed (G); 3rd molars unerupted in crypts.',key:{31:'H',32:'H',33:'H',34:'G',35:'G',36:'H',37:'G'}},
    {sex:'M',trueAge:12.5,tol:1.2,hint:'Adolescent dentition (~12.5Y): 31-36 closed/nearly closed (G-H); 37 roots 2/3 formed (G); 3rd molars unerupted in crypts.',key:{31:'H',32:'H',33:'H',34:'G',35:'G',36:'H',37:'G'}},
    {sex:'M',trueAge:12.5,tol:1.2,hint:'Adolescent dentition (~12.5Y): 31-36 closed/nearly closed (G-H); 37 roots 2/3 formed (G); 3rd molars unerupted in crypts.',key:{31:'H',32:'H',33:'H',34:'G',35:'G',36:'H',37:'G'}},
    {sex:'M',trueAge:12.5,tol:1.2,hint:'Adolescent dentition (~12.5Y): 31-36 closed/nearly closed (G-H); 37 roots 2/3 formed (G); 3rd molars unerupted in crypts.',key:{31:'H',32:'H',33:'H',34:'G',35:'G',36:'H',37:'G'}},
    {sex:'M',trueAge:12.5,tol:1.2,hint:'Adolescent dentition (~12.5Y): 31-36 closed/nearly closed (G-H); 37 roots 2/3 formed (G); 3rd molars unerupted in crypts.',key:{31:'H',32:'H',33:'H',34:'G',35:'G',36:'H',37:'G'}},
    {sex:'M',trueAge:12.5,tol:1.2,hint:'Adolescent dentition (~12.5Y): 31-36 closed/nearly closed (G-H); 37 roots 2/3 formed (G); 3rd molars unerupted in crypts.',key:{31:'H',32:'H',33:'H',34:'G',35:'G',36:'H',37:'G'}}
  ];
  const ADULT_KEYS = [
    {trueAge:38.4,tol:5,rdt:3.10,hint:'Moderate RDT (~3.1 mm); secondary dentin narrowing pulp chamber.'},
    {trueAge:52.0,tol:5,rdt:5.20,hint:'Pronounced apical translucency (~5.2 mm).'},
    {trueAge:25.8,tol:5,rdt:1.15,hint:'Minimal translucency (~1.15 mm); wide pulp chamber.'},
    {trueAge:62.3,tol:5,rdt:6.80,hint:'Extensive RDT (~6.8 mm); marked pulp recession.'},
    {trueAge:44.6,tol:5,rdt:4.05,hint:'Intermediate RDT (~4.05 mm).'},
    {trueAge:33.9,tol:5,rdt:2.40,hint:'Mild RDT (~2.40 mm).'},
    {trueAge:56.2,tol:5,rdt:5.85,hint:'Advanced RDT (~5.85 mm).'},
    {trueAge:28.7,tol:5,rdt:1.60,hint:'Early adult dentition (~1.60 mm).'},
    {trueAge:47.5,tol:5,rdt:4.50,hint:'RDT ~4.50 mm; noticeable coronal pulp reduction.'},
    {trueAge:42.0,tol:5,rdt:3.65,hint:'RDT ~3.65 mm; moderate constriction.'},
    {trueAge:36.2,tol:5,rdt:2.80,hint:'Moderate pulp narrowing (~2.80 mm).'},
    {trueAge:49.8,tol:5,rdt:4.90,hint:'RDT ~4.90 mm; moderate occlusal attrition.'},
    {trueAge:31.5,tol:5,rdt:2.05,hint:'Early–mid adult (~2.05 mm).'},
    {trueAge:58.0,tol:5,rdt:6.10,hint:'Advanced RDT (~6.10 mm); narrow canals.'}
  ];

  const STATIONS = [];
  for(let i=0;i<14;i++){
    const stNum = String(i+1).padStart(2,'0');
    STATIONS.push({
      n: i,
      stationNum: i+1,
      room: (i < 3 ? 'FMT Demo' : (i < 6 ? 'Pathology Demo' : 'Pharmacology')),
      label: `Station ${stNum} (${i < 3 ? 'FMT Demo' : (i < 6 ? 'Pathology Demo' : 'Pharmacology')})`,
      facPin: `F${101+i}`,
      mixed: Object.assign({id:`AGE-M${stNum}`}, MIX_KEYS[i]),
      adult: Object.assign({id:`AGE-A${stNum}`}, ADULT_KEYS[i])
    });
  }

  /* Room-safe OPG assignment:
     - Stations 1-3, 4-6, 7-9, 10-12: 9 unique OPGs per 3-station room (groups A/B/C -> 3 per station)
     - Stations 13-14 (4th station in 40-seat room): 3 new OPGs (cases 10-12 in S1, 22-24 in S2)
     - Session 2 uses completely separate OPGs (13-24) */
  function getStationCase(session, stationNum, group){
    const s = (session === 2) ? 2 : 1;
    const st = Math.max(1, Math.min(14, parseInt(stationNum,10) || 1));
    const gIdx = ({A:0, B:1, C:2})[String(group||'A').toUpperCase()] || 0;
    const baseOffset = (s === 2) ? 12 : 0;
    const slotInSession = (st >= 13) ? (9 + gIdx) : (((st - 1) % 3) * 3 + gIdx);
    return DVI_CASES[baseOffset + slotInSession];
  }

  function getSessionAmPool(session){
    const s = (session === 2) ? 2 : 1;
    return AM_POOL.filter(a => a.session === s);
  }

  /* Willems (2001) Table */
  const MIX_TEETH = [31,32,33,34,35,36,37];
  const STAGES = ['','A','B','C','D','E','F','G','H'];
  const WILLEMS = {
    M:{
      31:{C:1.68,D:1.49,E:1.50,F:1.86,G:2.07,H:2.19},
      32:{C:0.55,D:0.63,E:0.74,F:1.08,G:1.32,H:1.64},
      33:{C:0.00,D:0.04,E:0.31,F:0.47,G:1.09,H:1.90},
      34:{A:0.15,B:0.56,C:0.75,D:1.11,E:1.48,F:1.83,G:2.33,H:2.73},
      35:{A:0.08,B:0.05,C:0.12,D:0.27,E:0.33,F:0.45,G:0.40,H:1.15},
      36:{C:0.00,D:0.69,E:1.14,F:1.60,G:1.95,H:2.15},
      37:{A:0.18,B:0.48,C:0.71,D:0.80,E:1.31,F:2.00,G:2.48,H:4.17}
    },
    F:{
      31:{C:1.83,D:2.19,E:2.34,F:2.82,G:3.19,H:3.14},
      32:{C:0.00,D:0.29,E:0.32,F:0.49,G:0.79,H:0.70},
      33:{C:0.60,D:0.54,E:0.62,F:1.08,G:1.72,H:2.00},
      34:{A:-0.95,B:-0.15,C:0.16,D:0.41,E:0.60,F:1.27,G:1.58,H:2.19},
      35:{A:-0.19,B:0.01,C:0.27,D:0.17,E:0.35,F:0.35,G:0.55,H:1.51},
      36:{C:0.14,D:0.62,E:0.90,F:1.56,G:1.82,H:2.21},
      37:{A:0.14,B:0.11,C:0.21,D:0.32,E:0.66,F:1.28,G:2.09,H:4.04}
    }
  };
  function calcWillems(sex, stMap){
    const tbl = WILLEMS[sex||'M']; let sum=0, cnt=0;
    MIX_TEETH.forEach(t => { const g=stMap[t]; if(g && tbl[t][g]!==undefined){ sum+=tbl[t][g]; cnt++; } });
    return cnt===7 ? sum : null;
  }

  const PTR_COEF = {
    LI:{name:'Lateral Incisor (LI)', a:60.703, b:-184.286, se:12.28},
    C:{name:'Canine (C)', a:64.413, b:-195.265, se:10.76},
    PM1:{name:'First Premolar (PM1)', a:58.441, b:-169.436, se:12.45}
  };

  const same = (a,b) => [...a.c].sort().join()===[...b.c].sort().join() && (!b.s.length || [...a.s].sort().join()===[...b.s].sort().join());

  function stateKey(session, stationNum, group){
    return `dvi26w-s${session}-st${String(stationNum).padStart(2,'0')}-${String(group||'A').toUpperCase()}`;
  }

  function freshState(session, stationNum, group){
    const st = STATIONS[(stationNum||1)-1] || STATIONS[0];
    return {
      session: session || 1,
      station: st.stationNum,
      group: String(group || 'A').toUpperCase(),
      stream: 'Medical',
      name: '',
      roll: '',
      pmMeta: {material:'Maxilla + mandible', condition:'Charred / fire-exposed', images:'Digital OPG + photos', dentition:'Permanent', notes:''},
      chart: {},
      dna: null,
      dnaErr: 0,
      am: undefined,
      verdict: '',
      amNotes: '',
      dviDone: false,
      mix: {sex:st.mixed.sex, stages:{}, estAge:'', rangeLo:'', rangeHi:'', notes:'', done:false},
      adult: {tooth:'C', toothArea:'', pulpArea:'', ptr:'', estAge:'', rangeLo:'', rangeHi:'', notes:'', done:false, polyT:[], polyP:[]},
      fac: {signed:false, name:'', remarks:''},
      updatedAt: 0
    };
  }

  function loadStationState(session, stationNum, group){
    try{
      const raw = localStorage.getItem(stateKey(session, stationNum, group));
      if(raw) return Object.assign(freshState(session, stationNum, group), JSON.parse(raw));
    }catch(e){}
    return freshState(session, stationNum, group);
  }

  function scoreAll32(s){
    const dviCase = getStationCase(s.session, s.station, s.group);
    const st = STATIONS[(s.station||1)-1] || STATIONS[0];
    let ok = 0;
    ALL32.forEach(k => { if(s.chart[k] && same(s.chart[k], dviCase.tr[k])) ok++; });
    const ch = Math.round(ok / 32 * 100);
    let dn = 0;
    if(s.dna != null){
      const vm = ALL32.some(k => MOL32.includes(k) && dviCase.tr[k].c[0] === 'vig');
      dn = dviCase.tr[s.dna] && dviCase.tr[s.dna].c[0] === 'vig' ? (MOL32.includes(s.dna) || !vm ? 1 : 0.5) : 0;
      if(s.dnaErr) dn = Math.max(0, dn - 0.5);
    }
    const id = s.am === dviCase.am;
    const mAge = parseFloat(s.mix.estAge);
    const mErr = isNaN(mAge) ? null : Math.abs(mAge - st.mixed.trueAge);
    const mPts = mErr == null ? 0 : (mErr <= st.mixed.tol ? 15 : (mErr <= 2.5 ? 8 : 0));
    const aAge = parseFloat(s.adult.estAge);
    const aErr = isNaN(aAge) ? null : Math.abs(aAge - st.adult.trueAge);
    const aPts = aErr == null ? 0 : (aErr <= st.adult.tol ? 15 : (aErr <= 10 ? 8 : 0));
    const dviPts = Math.round(ch * 0.35 + dn * 15 + (id ? 20 : 0));
    return {ch, ok, dn, id, mErr, mPts, aErr, aPts, dviPts, tot: dviPts + mPts + aPts};
  }

  function makeCsv(list){
    const hdr = 'session,station,subgroup,opg_id,pm_id,stream,student_name,roll,pink_32_pct,dna_tooth,dvi_choice,dvi_key,mixed_age,mixed_key,adult_age,adult_key,faculty_signed,total_score\n';
    return hdr + list.map(s => {
      const c = scoreAll32(s), dc = getStationCase(s.session, s.station, s.group), st = STATIONS[(s.station||1)-1];
      return [
        `Session ${s.session}`, st.label, `Group ${s.group}`, `OPG-${dc.opgNum}`, dc.pmId,
        s.stream||'', s.name, s.roll, c.ch, s.dna??'', s.am??'', dc.am,
        s.mix.estAge, st.mixed.trueAge, s.adult.estAge, st.adult.trueAge,
        s.fac.signed ? 'YES' : 'NO', c.tot
      ].map(v => `"${String(v??'').replace(/"/g,'""')}"`).join(',');
    }).join('\n');
  }

  global.DVI_DATA = {
    UP, LOW, ALL32, MOL32, CODES, COL, GR, TOOTHN, FDIQ, fdiName, SURF,
    parseChart32, DVI_CASES, AM_POOL, STATIONS,
    getStationCase, getSessionAmPool,
    MIX_TEETH, STAGES, WILLEMS, calcWillems, PTR_COEF,
    same, stateKey, freshState, loadStationState, scoreAll32, makeCsv
  };
})(window);
