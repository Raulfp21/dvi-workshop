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

  /* 12 Finalized DVI OPG Cases (01-12 for Session 1; shuffled as 13-24 for Session 2) */
  const BASE_PATTERNS = [
    /* OPG-01 */
    { pmDesc:'OPG-01: Extensive bilateral posterior edentulism. Maxillary right posterior teeth (18–14), upper left 24/27/28, and mandibular posteriors (48, 47, 45, 44, 35–38) are missing ante-mortem. Upper left 25 and 26 carry radiopaque crowns/bridge (crp). Tooth 46 is an isolated tilted molar. Remaining anteriors are intact.',
      chartStr:'18 mis;17 mis;16 mis;15 mis;14 mis;24 mis;25 crp;26 crp;27 mis;28 mis;48 mis;47 mis;45 mis;44 mis;35 mis;36 mis;37 mis;38 mis', dna:46, age:58, sex:'M', info:'Retired driver. Extensive posterior extractions; upper left bridge (25–26).' },
    /* OPG-02 */
    { pmDesc:'OPG-02: Mostly complete adult dentition. Lower left central incisor (31) shows a radiopaque root/canal post restoration (rct). Both mandibular third molars (38, 48) are mesioangularly impacted (ano). Upper third molars (18, 28) are missing ante-mortem. All remaining teeth are virgin intact.',
      chartStr:'18 mis;28 mis;31 rct;38 ano;48 ano', dna:36, age:29, sex:'M', info:'Technician. Endodontic post on 31; impacted lower wisdom teeth.' },
    /* OPG-03 */
    { pmDesc:'OPG-03: Maxillary lateral incisors (12, 22) show root canal treatment with full porcelain crowns (rct+crp). Lower right first molar (46) and lower left 35, 36 are missing ante-mortem. Lower right second molar (47) has an occlusal amalgam filling (amf O). Both lower third molars (38, 48) are present and mesioangularly tilted (ano). Incidental metallic nose stud visible over right nasal cavity.',
      chartStr:'12 rct+crp;22 rct+crp;46 mis;47 amf O;35 mis;36 mis;38 ano;48 ano', dna:37, age:39, sex:'F', info:'Teacher. Upper lateral crowns placed 2019; lower molars extracted; tilted lower wisdom teeth; nose piercing.' },
    /* OPG-04 */
    { pmDesc:'OPG-04: Nearly complete intact adult dentition. Lower right third molar (48) is mesioangularly impacted (ano). Upper third molars (18, 28) and lower left third molar (38) are missing ante-mortem. All other teeth are sound and virgin intact.',
      chartStr:'18 mis;28 mis;38 mis;48 ano', dna:46, age:26, sex:'M', info:'Graduate student. Impacted 48; no dental restorations on record.' },
    /* OPG-05 */
    { pmDesc:'OPG-05: Multiple endodontic and restorative markers. Tooth 16 shows root canal treatment with radiopaque amalgam restoration (rct+amf). Tooth 17 has an occlusal amalgam filling (amf O). Tooth 12 shows root canal treatment (rct). Teeth 26 and 36 show root canal treatment with radiopaque coronal restorations (rct+amf). Remaining teeth are virgin.',
      chartStr:'16 rct+amf;17 amf O;12 rct;26 rct+amf;36 rct+amf', dna:46, age:44, sex:'M', info:'Accountant. Multiple root canals (12, 16, 26, 36) and amalgam restorations.' },
    /* OPG-06 */
    { pmDesc:'OPG-06: Lower right third molar (48) is horizontally impacted (ano). Upper left lateral incisor (22) and lower left canine (33) show root canal treatment with radiopaque crowns (rct+crp). Upper third molars (18, 28) are missing ante-mortem. Remaining teeth are virgin intact.',
      chartStr:'18 mis;28 mis;22 rct+crp;33 rct+crp;48 ano', dna:36, age:40, sex:'M', info:'Engineer. Horizontally impacted 48; RCT + crowns on 22 and 33.' },
    /* OPG-07 */
    { pmDesc:'OPG-07: Clean full permanent dentition with two high-contrast lower-arch markers: lower right first molar (46) is missing ante-mortem with healed bone (mis), and lower left first molar (36) has completed root canal treatment with a full radiopaque crown (rct+crp). All other teeth are virgin intact.',
      chartStr:'46 mis;36 rct+crp', dna:37, age:36, sex:'M', info:'Pharmacist. Lower right 46 extracted; RCT + crown on 36.' },
    /* OPG-08 */
    { pmDesc:'OPG-08: Lower right first molar (46) shows root canal treatment with a radiopaque full crown (rct+crp). Upper third molars (18, 28) are missing ante-mortem. All remaining teeth are present and virgin intact.',
      chartStr:'18 mis;28 mis;46 rct+crp', dna:36, age:48, sex:'M', info:'Business owner. RCT + crown on 46; remaining dentition intact.' },
    /* OPG-09 */
    { pmDesc:'OPG-09: Severe bilateral lower posterior edentulism (48, 47, 46, 45 and 35, 36, 37, 38 missing ante-mortem). Upper arch shows missing premolars/molars at 15, 14, 25, and 26 (mis). Remaining anterior teeth and upper molars are present.',
      chartStr:'15 mis;14 mis;25 mis;26 mis;48 mis;47 mis;46 mis;45 mis;35 mis;36 mis;37 mis;38 mis', dna:16, age:61, sex:'M', info:'Farmer. Long-standing bilateral lower posterior tooth loss.' },
    /* OPG-10 */
    { pmDesc:'OPG-10: Lower left second molar (37) is missing ante-mortem (mis), with mesially tilted 38 carrying an occlusal amalgam filling (amf O). Lower left first molar (36) shows gross caries / retained root (car). Upper right premolars (15, 14) are missing ante-mortem (mis). Remaining teeth are intact.',
      chartStr:'15 mis;14 mis;36 car;37 mis;38 amf O', dna:46, age:37, sex:'M', info:'Contractor. Missing 37 and upper right premolars; occlusal filling on 38.' },
    /* OPG-11 */
    { pmDesc:'OPG-11: Anterior maxillary fixed bridge/crowns spanning 12, 11, and 21 with root canal treatment on 21 (12 crp, 11 crp, 21 rct+crp). Bilateral mandibular first molar crowns: 36 shows root canal treatment with full crown (rct+crp) and 46 carries a full radiopaque crown (crp). Occlusal amalgam fillings on all four second molars (17, 27, 37, 47 amf O). Right third molars (18, 48) are impacted/unerupted (ano); left third molars (28, 38) are missing ante-mortem (mis).',
      chartStr:'18 ano;17 amf O;12 crp;11 crp;21 rct+crp;27 amf O;28 mis;36 rct+crp;37 amf O;38 mis;46 crp;47 amf O;48 ano', dna:16, age:46, sex:'M', info:'Bank manager. Upper anterior bridge with RCT on 21; lower first molar crowns (36 RCT+crown, 46 crown); second molar fillings.' },
    /* OPG-12 */
    { pmDesc:'OPG-12: High-uniqueness markers: threaded metallic dental implant replacing upper right first molar (16 imp), root canal treatment with full crown on upper left first molar (26 rct+crp), and occlusal amalgam filling on lower right first molar (46 amf O). Upper 18, 28 are unerupted/impacted (ano); lower 38, 48 are missing (mis).',
      chartStr:'16 imp;26 rct+crp;46 amf O;18 ano;28 ano;38 mis;48 mis', dna:36, age:45, sex:'M', info:'Architect. Upper right dental implant (16); RCT + crown (26); amalgam (46).' }
  ];

  /* Shuffled Session 2 Pool (OPG-13 to OPG-24) */
  const S2_PATTERNS = [
    /* OPG-13 */
    { pmDesc:'OPG-13: Lower right first molar (46) shows root canal treatment with a radiopaque full crown (rct+crp). Upper third molars (18, 28) are missing ante-mortem. All remaining teeth are present and virgin intact.',
      chartStr:'18 mis;28 mis;46 rct+crp', dna:36, age:48, sex:'M', info:'Business owner. RCT + crown on 46; remaining dentition intact.' },
    /* OPG-14 */
    { pmDesc:'OPG-14: High-uniqueness markers: threaded metallic dental implant replacing upper right first molar (16 imp), root canal treatment with full crown on upper left first molar (26 rct+crp), and occlusal amalgam filling on lower right first molar (46 amf O). Upper 18, 28 are unerupted/impacted (ano); lower 38, 48 are missing (mis).',
      chartStr:'16 imp;26 rct+crp;46 amf O;18 ano;28 ano;38 mis;48 mis', dna:36, age:45, sex:'M', info:'Architect. Upper right dental implant (16); RCT + crown (26); amalgam (46).' },
    /* OPG-15 */
    { pmDesc:'OPG-15: Maxillary lateral incisors (12, 22) show root canal treatment with full porcelain crowns (rct+crp). Lower right first molar (46) and lower left 35, 36 are missing ante-mortem. Lower right second molar (47) has an occlusal amalgam filling (amf O). Both lower third molars (38, 48) are present and mesioangularly tilted (ano). Incidental metallic nose stud visible over right nasal cavity.',
      chartStr:'12 rct+crp;22 rct+crp;46 mis;47 amf O;35 mis;36 mis;38 ano;48 ano', dna:37, age:39, sex:'F', info:'Teacher. Upper lateral crowns placed 2019; lower molars extracted; tilted lower wisdom teeth; nose piercing.' },
    /* OPG-16 */
    { pmDesc:'OPG-16: Lower left second molar (37) is missing ante-mortem (mis), with mesially tilted 38 carrying an occlusal amalgam filling (amf O). Lower left first molar (36) shows gross caries / retained root (car). Upper right premolars (15, 14) are missing ante-mortem (mis). Remaining teeth are intact.',
      chartStr:'15 mis;14 mis;36 car;37 mis;38 amf O', dna:46, age:37, sex:'M', info:'Contractor. Missing 37 and upper right premolars; occlusal filling on 38.' },
    /* OPG-17 */
    { pmDesc:'OPG-17: Extensive bilateral posterior edentulism. Maxillary right posterior teeth (18–14), upper left 24/27/28, and mandibular posteriors (48, 47, 45, 44, 35–38) are missing ante-mortem. Upper left 25 and 26 carry radiopaque crowns/bridge (crp). Tooth 46 is an isolated tilted molar. Remaining anteriors are intact.',
      chartStr:'18 mis;17 mis;16 mis;15 mis;14 mis;24 mis;25 crp;26 crp;27 mis;28 mis;48 mis;47 mis;45 mis;44 mis;35 mis;36 mis;37 mis;38 mis', dna:46, age:58, sex:'M', info:'Retired driver. Extensive posterior extractions; upper left bridge (25–26).' },
    /* OPG-18 */
    { pmDesc:'OPG-18: Lower right third molar (48) is horizontally impacted (ano). Upper left lateral incisor (22) and lower left canine (33) show root canal treatment with radiopaque crowns (rct+crp). Upper third molars (18, 28) are missing ante-mortem. Remaining teeth are virgin intact.',
      chartStr:'18 mis;28 mis;22 rct+crp;33 rct+crp;48 ano', dna:36, age:40, sex:'M', info:'Engineer. Horizontally impacted 48; RCT + crowns on 22 and 33.' },
    /* OPG-19 */
    { pmDesc:'OPG-19: Anterior maxillary fixed bridge/crowns spanning 12, 11, and 21 with root canal treatment on 21 (12 crp, 11 crp, 21 rct+crp). Bilateral mandibular first molar crowns: 36 shows root canal treatment with full crown (rct+crp) and 46 carries a full radiopaque crown (crp). Occlusal amalgam fillings on all four second molars (17, 27, 37, 47 amf O). Right third molars (18, 48) are impacted/unerupted (ano); left third molars (28, 38) are missing ante-mortem (mis).',
      chartStr:'18 ano;17 amf O;12 crp;11 crp;21 rct+crp;27 amf O;28 mis;36 rct+crp;37 amf O;38 mis;46 crp;47 amf O;48 ano', dna:16, age:46, sex:'M', info:'Bank manager. Upper anterior bridge with RCT on 21; lower first molar crowns (36 RCT+crown, 46 crown); second molar fillings.' },
    /* OPG-20 */
    { pmDesc:'OPG-20: Nearly complete intact adult dentition. Lower right third molar (48) is mesioangularly impacted (ano). Upper third molars (18, 28) and lower left third molar (38) are missing ante-mortem. All other teeth are sound and virgin intact.',
      chartStr:'18 mis;28 mis;38 mis;48 ano', dna:46, age:26, sex:'M', info:'Graduate student. Impacted 48; no dental restorations on record.' },
    /* OPG-21 */
    { pmDesc:'OPG-21: Severe bilateral lower posterior edentulism (48, 47, 46, 45 and 35, 36, 37, 38 missing ante-mortem). Upper arch shows missing premolars/molars at 15, 14, 25, and 26 (mis). Remaining anterior teeth and upper molars are present.',
      chartStr:'15 mis;14 mis;25 mis;26 mis;48 mis;47 mis;46 mis;45 mis;35 mis;36 mis;37 mis;38 mis', dna:16, age:61, sex:'M', info:'Farmer. Long-standing bilateral lower posterior tooth loss.' },
    /* OPG-22 */
    { pmDesc:'OPG-22: Mostly complete adult dentition. Lower left central incisor (31) shows a radiopaque root/canal post restoration (rct). Both mandibular third molars (38, 48) are mesioangularly impacted (ano). Upper third molars (18, 28) are missing ante-mortem. All remaining teeth are virgin intact.',
      chartStr:'18 mis;28 mis;31 rct;38 ano;48 ano', dna:36, age:29, sex:'M', info:'Technician. Endodontic post on 31; impacted lower wisdom teeth.' },
    /* OPG-23 */
    { pmDesc:'OPG-23: Clean full permanent dentition with two high-contrast lower-arch markers: lower right first molar (46) is missing ante-mortem with healed bone (mis), and lower left first molar (36) has completed root canal treatment with a full radiopaque crown (rct+crp). All other teeth are virgin intact.',
      chartStr:'46 mis;36 rct+crp', dna:37, age:36, sex:'M', info:'Pharmacist. Lower right 46 extracted; RCT + crown on 36.' },
    /* OPG-24 */
    { pmDesc:'OPG-24: Multiple endodontic and restorative markers. Tooth 16 shows root canal treatment with radiopaque amalgam restoration (rct+amf). Tooth 17 has an occlusal amalgam filling (amf O). Tooth 12 shows root canal treatment (rct). Teeth 26 and 36 show root canal treatment with radiopaque coronal restorations (rct+amf). Remaining teeth are virgin.',
      chartStr:'16 rct+amf;17 amf O;12 rct;26 rct+amf;36 rct+amf', dna:46, age:44, sex:'M', info:'Accountant. Multiple root canals (12, 16, 26, 36) and amalgam restorations.' }
  ];

  const DVI_CASES = [];
  const AM_POOL = [];
  for(let i=0;i<24;i++){
    const sess = i < 12 ? 1 : 2;
    const num = String(i+1).padStart(2,'0');
    const rec = sess === 1 ? BASE_PATTERNS[i] : S2_PATTERNS[i - 12];
    const amId = `AM-${num}`;
    const pmId = `PM-S${sess}-${num}`;
    DVI_CASES.push({
      idx: i,
      session: sess,
      opgNum: num,
      pmId: pmId,
      imgPath: `assets/pm/opg${num}.jpg`,
      pmDesc: rec.pmDesc,
      chartStr: rec.chartStr,
      tr: parseChart32(rec.chartStr),
      dna: rec.dna,
      am: amId
    });
    AM_POOL.push({
      idx: i,
      session: sess,
      id: amId,
      imgPath: `assets/am/am${num}.jpg`,
      age: rec.age,
      sex: rec.sex,
      lastDate: sess === 1 ? '2023-08-14' : '2024-02-19',
      info: rec.info,
      chartStr: rec.chartStr.replace(/;?\d+\s+pmo/g,'').replace(/;?\d+\s+frx/g,''),
      summary: rec.chartStr ? rec.chartStr.replace(/;/g, '; ') + '; rest vig' : 'All 32 teeth vig',
      tr: parseChart32(rec.chartStr)
    });
  }

  /* 14 Stations (F101 - F114) with dedicated Mixed/Adolescent & Adult Age cases */
  const MIX_KEYS = [
    /* Room 1 (FMT Demo · St 1-4): 11Y Female mixed dentition */
    {sex:'F',trueAge:11.0,tol:1.2,hint:'11Y Female mixed dentition: incisors closed (H); canine/premolars Stage F-G; 37 early root (E-F); 3rd molars absent.',key:{31:'H',32:'H',33:'G',34:'F',35:'F',36:'H',37:'F'}},
    {sex:'F',trueAge:11.0,tol:1.2,hint:'11Y Female mixed dentition: incisors closed (H); canine/premolars Stage F-G; 37 early root (E-F); 3rd molars absent.',key:{31:'H',32:'H',33:'G',34:'F',35:'F',36:'H',37:'F'}},
    {sex:'F',trueAge:11.0,tol:1.2,hint:'11Y Female mixed dentition: incisors closed (H); canine/premolars Stage F-G; 37 early root (E-F); 3rd molars absent.',key:{31:'H',32:'H',33:'G',34:'F',35:'F',36:'H',37:'F'}},
    /* Room 2 (Pathology Demo · St 5-8): ~7.5Y Early Mixed dentition */
    {sex:'M',trueAge:7.5,tol:1.2,hint:'Early mixed dentition (~7.5Y): 36 roots forming (F); deciduous molars retained over premolar buds (D); 37 crown forming (C-D).',key:{31:'G',32:'F',33:'D',34:'D',35:'C',36:'F',37:'C'}},
    {sex:'M',trueAge:7.5,tol:1.2,hint:'Early mixed dentition (~7.5Y): 36 roots forming (F); deciduous molars retained over premolar buds (D); 37 crown forming (C-D).',key:{31:'G',32:'F',33:'D',34:'D',35:'C',36:'F',37:'C'}},
    {sex:'M',trueAge:7.5,tol:1.2,hint:'Early mixed dentition (~7.5Y): 36 roots forming (F); deciduous molars retained over premolar buds (D); 37 crown forming (C-D).',key:{31:'G',32:'F',33:'D',34:'D',35:'C',36:'F',37:'C'}},
    /* Room 3 (Pharmacology · St 9-14): ~12.5Y Adolescent dentition (3rd molars in crypts) */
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
      room: (i < 4 ? 'FMT Demo' : (i < 8 ? 'Pathology Demo' : 'Pharmacology')),
      label: `Station ${stNum} (${i < 4 ? 'FMT Demo' : (i < 8 ? 'Pathology Demo' : 'Pharmacology')})`,
      facPin: `F${101+i}`,
      mixed: Object.assign({id:`AGE-M${stNum}`}, MIX_KEYS[i]),
      adult: Object.assign({id:`AGE-A${stNum}`}, ADULT_KEYS[i])
    });
  }

  /* Room-to-OPG assignment across 3 rooms (4-4-6 split):
     - Room 1 (FMT Demo · St 01-04): 12 subgroups -> OPG 01-12 (zero overlap)
     - Room 2 (Pathology Demo · St 05-08): 12 subgroups -> OPG 01-12 (zero overlap)
     - Room 3 (Pharmacology · St 09-14): St 09-12 -> OPG 01-12; St 13-14 -> OPG 01-06 (4 tables apart)
     - Session 2 uses shuffled Pool 2 (OPG 13-24) */
  function getStationCase(session, stationNum, group){
    const s = (session === 2) ? 2 : 1;
    const st = Math.max(1, Math.min(14, parseInt(stationNum,10) || 1));
    const gIdx = ({A:0, B:1, C:2})[String(group||'A').toUpperCase()] || 0;
    const baseOffset = (s === 2) ? 12 : 0;
    const slotInSession = ((st - 1) % 4) * 3 + gIdx;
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
    const pinkPts = Math.round(ch * 0.50);
    const dnaPts = Math.round(dn * 20);
    const idPts = id ? 30 : 0;
    const dviPts = pinkPts + dnaPts + idPts;
    return {ch, ok, dn, id, pinkPts, dnaPts, idPts, dviPts, tot: dviPts};
  }

  function makeCsv(list){
    const hdr = 'session,station,subgroup,opg_id,pm_id,stream,student_name,roll,pink_32_pct,dna_tooth,dvi_choice,dvi_key,mixed_age_recorded,adult_age_recorded,faculty_signed,dvi_score_100\n';
    return hdr + list.map(s => {
      const c = scoreAll32(s), dc = getStationCase(s.session, s.station, s.group), st = STATIONS[(s.station||1)-1];
      return [
        `Session ${s.session}`, st.label, `Group ${s.group}`, `OPG-${dc.opgNum}`, dc.pmId,
        s.stream||'', s.name, s.roll, c.ch, s.dna??'', s.am??'', dc.am,
        (s.mix && s.mix.estAge) || '', (s.adult && s.adult.estAge) || '',
        (s.fac && s.fac.signed) ? 'YES' : 'NO', c.tot
      ].map(v => `"${String(v??'').replace(/"/g,'""')}"`).join(',');
    }).join('\n');
  }).join('\n');
  }



  const ROOM_FACULTY = {
    'FMT01':   { room: 1, roomName: 'Room 1 · FMT Demo',        faculty: 'Dr. T. Ragavan',       stations: [1,2,3,4] },
    'PATH02':  { room: 2, roomName: 'Room 2 · Pathology Demo',  faculty: 'Dr. Mohammad Asif',    stations: [5,6,7,8] },
    'PHARM03': { room: 3, roomName: 'Room 3 · Pharmacology',    faculty: 'Dr. P. Potriselvan',   stations: [9,10,11,12,13,14] }
  };
  const MASTER_FACULTY = 'Dr. Raghul. K & Dr. Soundarrajan. T';

  const SESSION_PASSCODES = {"1": "MOLAR26", "2": "CANINE26"};
  const TABLE_CODES = {"MGYRF": {"session": 1, "station": 1, "group": "A"}, "QTWZW": {"session": 1, "station": 1, "group": "B"}, "VPJHN": {"session": 1, "station": 1, "group": "C"}, "SP973": {"session": 1, "station": 2, "group": "A"}, "MH96T": {"session": 1, "station": 2, "group": "B"}, "2NGBJ": {"session": 1, "station": 2, "group": "C"}, "PRCJH": {"session": 1, "station": 3, "group": "A"}, "BMD3N": {"session": 1, "station": 3, "group": "B"}, "2A5F2": {"session": 1, "station": 3, "group": "C"}, "EBTMB": {"session": 1, "station": 4, "group": "A"}, "GRJZV": {"session": 1, "station": 4, "group": "B"}, "PM9PB": {"session": 1, "station": 4, "group": "C"}, "FNC7T": {"session": 1, "station": 5, "group": "A"}, "GAZUX": {"session": 1, "station": 5, "group": "B"}, "5A37R": {"session": 1, "station": 5, "group": "C"}, "4YW48": {"session": 1, "station": 6, "group": "A"}, "WA5P6": {"session": 1, "station": 6, "group": "B"}, "WZZMH": {"session": 1, "station": 6, "group": "C"}, "NKYH3": {"session": 1, "station": 7, "group": "A"}, "NAFDX": {"session": 1, "station": 7, "group": "B"}, "BAJE8": {"session": 1, "station": 7, "group": "C"}, "E78FJ": {"session": 1, "station": 8, "group": "A"}, "S9TSQ": {"session": 1, "station": 8, "group": "B"}, "2WN23": {"session": 1, "station": 8, "group": "C"}, "VFF4D": {"session": 1, "station": 9, "group": "A"}, "BT7GS": {"session": 1, "station": 9, "group": "B"}, "TV3EV": {"session": 1, "station": 9, "group": "C"}, "VF2B4": {"session": 1, "station": 10, "group": "A"}, "WC43B": {"session": 1, "station": 10, "group": "B"}, "TFQ9X": {"session": 1, "station": 10, "group": "C"}, "4CRFP": {"session": 1, "station": 11, "group": "A"}, "8Y6Z5": {"session": 1, "station": 11, "group": "B"}, "DANEW": {"session": 1, "station": 11, "group": "C"}, "BTFF8": {"session": 1, "station": 12, "group": "A"}, "NN7P8": {"session": 1, "station": 12, "group": "B"}, "JEGXM": {"session": 1, "station": 12, "group": "C"}, "FGYQR": {"session": 1, "station": 13, "group": "A"}, "RLDKV": {"session": 1, "station": 13, "group": "B"}, "LEGWP": {"session": 1, "station": 13, "group": "C"}, "U69F2": {"session": 1, "station": 14, "group": "A"}, "M9GGP": {"session": 1, "station": 14, "group": "B"}, "33DL2": {"session": 1, "station": 14, "group": "C"}, "ZRDL3": {"session": 2, "station": 1, "group": "A"}, "4V7SY": {"session": 2, "station": 1, "group": "B"}, "HZF4B": {"session": 2, "station": 1, "group": "C"}, "L2BU9": {"session": 2, "station": 2, "group": "A"}, "WH74S": {"session": 2, "station": 2, "group": "B"}, "XG9D2": {"session": 2, "station": 2, "group": "C"}, "Z2B8C": {"session": 2, "station": 3, "group": "A"}, "BK9XX": {"session": 2, "station": 3, "group": "B"}, "6JVEX": {"session": 2, "station": 3, "group": "C"}, "DKYHY": {"session": 2, "station": 4, "group": "A"}, "846R9": {"session": 2, "station": 4, "group": "B"}, "9NJ7E": {"session": 2, "station": 4, "group": "C"}, "PHUZY": {"session": 2, "station": 5, "group": "A"}, "RR6BT": {"session": 2, "station": 5, "group": "B"}, "2JQ3R": {"session": 2, "station": 5, "group": "C"}, "TF9X8": {"session": 2, "station": 6, "group": "A"}, "U5FYU": {"session": 2, "station": 6, "group": "B"}, "3BGZ9": {"session": 2, "station": 6, "group": "C"}, "K796G": {"session": 2, "station": 7, "group": "A"}, "V6XJ6": {"session": 2, "station": 7, "group": "B"}, "D52VK": {"session": 2, "station": 7, "group": "C"}, "XLXGB": {"session": 2, "station": 8, "group": "A"}, "2RPJN": {"session": 2, "station": 8, "group": "B"}, "6XDXA": {"session": 2, "station": 8, "group": "C"}, "BDLQX": {"session": 2, "station": 9, "group": "A"}, "DZHDT": {"session": 2, "station": 9, "group": "B"}, "NGZZZ": {"session": 2, "station": 9, "group": "C"}, "5JKJV": {"session": 2, "station": 10, "group": "A"}, "8TNZ3": {"session": 2, "station": 10, "group": "B"}, "SAJ9D": {"session": 2, "station": 10, "group": "C"}, "PEJQQ": {"session": 2, "station": 11, "group": "A"}, "U7VGV": {"session": 2, "station": 11, "group": "B"}, "9M5NX": {"session": 2, "station": 11, "group": "C"}, "LZZPS": {"session": 2, "station": 12, "group": "A"}, "P458W": {"session": 2, "station": 12, "group": "B"}, "498QK": {"session": 2, "station": 12, "group": "C"}, "NEWMK": {"session": 2, "station": 13, "group": "A"}, "JJAH7": {"session": 2, "station": 13, "group": "B"}, "UBJDM": {"session": 2, "station": 13, "group": "C"}, "XXCCX": {"session": 2, "station": 14, "group": "A"}, "YZF8D": {"session": 2, "station": 14, "group": "B"}, "7VSL2": {"session": 2, "station": 14, "group": "C"}};
  const SLOT_TO_CODE = {"1-01-A": "MGYRF", "1-01-B": "QTWZW", "1-01-C": "VPJHN", "1-02-A": "SP973", "1-02-B": "MH96T", "1-02-C": "2NGBJ", "1-03-A": "PRCJH", "1-03-B": "BMD3N", "1-03-C": "2A5F2", "1-04-A": "EBTMB", "1-04-B": "GRJZV", "1-04-C": "PM9PB", "1-05-A": "FNC7T", "1-05-B": "GAZUX", "1-05-C": "5A37R", "1-06-A": "4YW48", "1-06-B": "WA5P6", "1-06-C": "WZZMH", "1-07-A": "NKYH3", "1-07-B": "NAFDX", "1-07-C": "BAJE8", "1-08-A": "E78FJ", "1-08-B": "S9TSQ", "1-08-C": "2WN23", "1-09-A": "VFF4D", "1-09-B": "BT7GS", "1-09-C": "TV3EV", "1-10-A": "VF2B4", "1-10-B": "WC43B", "1-10-C": "TFQ9X", "1-11-A": "4CRFP", "1-11-B": "8Y6Z5", "1-11-C": "DANEW", "1-12-A": "BTFF8", "1-12-B": "NN7P8", "1-12-C": "JEGXM", "1-13-A": "FGYQR", "1-13-B": "RLDKV", "1-13-C": "LEGWP", "1-14-A": "U69F2", "1-14-B": "M9GGP", "1-14-C": "33DL2", "2-01-A": "ZRDL3", "2-01-B": "4V7SY", "2-01-C": "HZF4B", "2-02-A": "L2BU9", "2-02-B": "WH74S", "2-02-C": "XG9D2", "2-03-A": "Z2B8C", "2-03-B": "BK9XX", "2-03-C": "6JVEX", "2-04-A": "DKYHY", "2-04-B": "846R9", "2-04-C": "9NJ7E", "2-05-A": "PHUZY", "2-05-B": "RR6BT", "2-05-C": "2JQ3R", "2-06-A": "TF9X8", "2-06-B": "U5FYU", "2-06-C": "3BGZ9", "2-07-A": "K796G", "2-07-B": "V6XJ6", "2-07-C": "D52VK", "2-08-A": "XLXGB", "2-08-B": "2RPJN", "2-08-C": "6XDXA", "2-09-A": "BDLQX", "2-09-B": "DZHDT", "2-09-C": "NGZZZ", "2-10-A": "5JKJV", "2-10-B": "8TNZ3", "2-10-C": "SAJ9D", "2-11-A": "PEJQQ", "2-11-B": "U7VGV", "2-11-C": "9M5NX", "2-12-A": "LZZPS", "2-12-B": "P458W", "2-12-C": "498QK", "2-13-A": "NEWMK", "2-13-B": "JJAH7", "2-13-C": "UBJDM", "2-14-A": "XXCCX", "2-14-B": "YZF8D", "2-14-C": "7VSL2"};

  function lookupTableCode(raw){
    const c = String(raw || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    return TABLE_CODES[c] || null;
  }
  function getTableCode(session, stationNum, group){
    const k = `${session}-${String(stationNum).padStart(2,'0')}-${String(group||'A').toUpperCase()}`;
    return SLOT_TO_CODE[k] || '';
  }
  function verifySessionPasscode(session, raw){
    const expected = SESSION_PASSCODES[session];
    if(!expected) return false;
    return String(raw || '').trim().toUpperCase() === expected;
  }

  global.DVI_DATA = {
    UP, LOW, ALL32, MOL32, CODES, COL, GR, TOOTHN, FDIQ, fdiName, SURF,
    parseChart32, DVI_CASES, AM_POOL, STATIONS,
    getStationCase, getSessionAmPool,
    MIX_TEETH, STAGES, WILLEMS, calcWillems, PTR_COEF,
    same, stateKey, freshState, loadStationState, scoreAll32, makeCsv,
    SESSION_PASSCODES, TABLE_CODES, lookupTableCode, getTableCode, verifySessionPasscode, ROOM_FACULTY, MASTER_FACULTY
  };
})(window);
