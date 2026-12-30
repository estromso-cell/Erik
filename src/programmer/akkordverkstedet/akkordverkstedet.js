/* =========================================================================
   1. DATA  —  her legger du inn nye akkorder og sanger
   =========================================================================
   Strengene nummereres 1–6 fra den tynneste (høy E = 1) til den tykkeste
   (dyp E = 6).  Bånd telles fra sadelen: 1 = første bånd.

   En akkord kan ha flere godkjente fingersettinger (losninger).
   Hver løsning har:
      grep   : [{streng, band, finger}]   finger 1=peke 2=lang 3=ring 4=lille
      apne   : [strengenummer]            markeres med O
      dempet : [strengenummer]            markeres med X
   ========================================================================= */

const AKKORDER = {
  'E':  { fullt:'E-dur',  losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:2,finger:3},{streng:3,band:1,finger:1}],
              apne:[6,2,1], dempet:[] },
            { grep:[{streng:5,band:2,finger:3},{streng:4,band:2,finger:4},{streng:3,band:1,finger:2}],
              apne:[6,2,1], dempet:[] }
          ]},
  'A':  { fullt:'A-dur',  losninger:[
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:2,finger:2},{streng:2,band:2,finger:3}],
              apne:[5,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:2},{streng:3,band:2,finger:3},{streng:2,band:2,finger:4}],
              apne:[5,1], dempet:[6] }
          ]},
  'B7': { fullt:'B7',     losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:1,finger:1},{streng:3,band:2,finger:3},{streng:1,band:2,finger:4}],
              apne:[2], dempet:[6] }
          ]},
  'Em': { fullt:'E-moll', losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:2,finger:3}], apne:[6,3,2,1], dempet:[] },
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:2,finger:2}], apne:[6,3,2,1], dempet:[] }
          ]},
  'Am': { fullt:'A-moll', losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:3,band:2,finger:3},{streng:2,band:1,finger:1}],
              apne:[5,1], dempet:[6] }
          ]},
  'D':  { fullt:'D-dur',  losninger:[
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:3},{streng:1,band:2,finger:2}],
              apne:[4], dempet:[6,5] }
          ]},
  'Dm': { fullt:'D-moll', losninger:[
            { grep:[{streng:3,band:2,finger:2},{streng:2,band:3,finger:3},{streng:1,band:1,finger:1}],
              apne:[4], dempet:[6,5] }
          ]},
  'G':  { fullt:'G-dur',  losninger:[
            { grep:[{streng:6,band:3,finger:2},{streng:5,band:2,finger:1},{streng:1,band:3,finger:3}],
              apne:[4,3,2], dempet:[] },
            { grep:[{streng:6,band:3,finger:3},{streng:5,band:2,finger:2},{streng:1,band:3,finger:4}],
              apne:[4,3,2], dempet:[] }
          ]},
  'C':  { fullt:'C-dur',  losninger:[
            { grep:[{streng:5,band:3,finger:3},{streng:4,band:2,finger:2},{streng:2,band:1,finger:1}],
              apne:[3,1], dempet:[6] }
          ]},
  'A7': { fullt:'A7',     losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:2,band:2,finger:3}], apne:[5,3,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:1},{streng:2,band:2,finger:2}], apne:[5,3,1], dempet:[6] }
          ]},
  'E7': { fullt:'E7',     losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:3,band:1,finger:1}], apne:[6,4,2,1], dempet:[] }
          ]},
  'D7': { fullt:'D7',     losninger:[
            { grep:[{streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:2,finger:3}],
              apne:[4], dempet:[6,5] }
          ]},
  'G7': { fullt:'G7',     losninger:[
            { grep:[{streng:6,band:3,finger:3},{streng:5,band:2,finger:2},{streng:1,band:1,finger:1}],
              apne:[4,3,2], dempet:[] }
          ]},
  /* F-dur: firestrengsversjonen først (den vi lærer bort), full barré som alternativ.
     Pekefingeren ligger over streng 2 og 1 i begge – derfor to prikker med tallet 1. */
  'F':  { fullt:'F-dur',  losninger:[
            { grep:[{streng:4,band:3,finger:3},{streng:3,band:2,finger:2},
                    {streng:2,band:1,finger:1},{streng:1,band:1,finger:1}],
              apne:[], dempet:[6,5] },
            { grep:[{streng:6,band:1,finger:1},{streng:5,band:3,finger:3},{streng:4,band:3,finger:4},
                    {streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:1,finger:1}],
              apne:[], dempet:[] }
          ]},
  'C7': { fullt:'C7',     losninger:[
            { grep:[{streng:5,band:3,finger:3},{streng:4,band:2,finger:2},{streng:3,band:3,finger:4},{streng:2,band:1,finger:1}],
              apne:[1], dempet:[6] }
          ]},

  /* --- moll-septimer --- */
  'Em7':{ fullt:'Em7',    losninger:[
            { grep:[{streng:5,band:2,finger:2}], apne:[6,4,3,2,1], dempet:[] },
            { grep:[{streng:5,band:2,finger:1}], apne:[6,4,3,2,1], dempet:[] }
          ]},
  'Am7':{ fullt:'Am7',    losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:2,band:1,finger:1}],
              apne:[5,3,1], dempet:[6] }
          ]},
  'Dm7':{ fullt:'Dm7',    losninger:[
            { grep:[{streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:1,finger:1}],
              apne:[4], dempet:[6,5] },
            { grep:[{streng:3,band:2,finger:3},{streng:2,band:1,finger:1},{streng:1,band:1,finger:2}],
              apne:[4], dempet:[6,5] }
          ]},

  /* --- maj7 --- */
  'Cmaj7':{ fullt:'Cmaj7', losninger:[
            { grep:[{streng:5,band:3,finger:3},{streng:4,band:2,finger:2}], apne:[3,2,1], dempet:[6] },
            { grep:[{streng:5,band:3,finger:2},{streng:4,band:2,finger:1}], apne:[3,2,1], dempet:[6] }
          ]},
  'Amaj7':{ fullt:'Amaj7', losninger:[
            { grep:[{streng:4,band:2,finger:2},{streng:3,band:1,finger:1},{streng:2,band:2,finger:3}],
              apne:[5,1], dempet:[6] }
          ]},
  'Dmaj7':{ fullt:'Dmaj7', losninger:[
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:2,finger:2},{streng:1,band:2,finger:3}],
              apne:[4], dempet:[6,5] },
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:2,finger:1},{streng:1,band:2,finger:1}],
              apne:[4], dempet:[6,5] }
          ]},
  'Emaj7':{ fullt:'Emaj7', losninger:[
            { grep:[{streng:5,band:2,finger:3},{streng:4,band:1,finger:1},{streng:3,band:1,finger:2}],
              apne:[6,2,1], dempet:[] }
          ]},
  'Fmaj7':{ fullt:'Fmaj7', losninger:[
            { grep:[{streng:4,band:3,finger:3},{streng:3,band:2,finger:2},{streng:2,band:1,finger:1}],
              apne:[1], dempet:[6,5] }
          ]},
  'Gmaj7':{ fullt:'Gmaj7', losninger:[
            { grep:[{streng:6,band:3,finger:2},{streng:5,band:2,finger:1},{streng:1,band:2,finger:3}],
              apne:[4,3,2], dempet:[] }
          ]},

  /* --- add9 --- */
  'Cadd9':{ fullt:'Cadd9', losninger:[
            { grep:[{streng:5,band:3,finger:2},{streng:4,band:2,finger:1},{streng:2,band:3,finger:3}],
              apne:[3,1], dempet:[6] },
            { grep:[{streng:5,band:3,finger:2},{streng:4,band:2,finger:1},{streng:2,band:3,finger:4}],
              apne:[3,1], dempet:[6] }
          ]},
  'Aadd9':{ fullt:'Aadd9', losninger:[
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:4,finger:4},{streng:2,band:2,finger:2}],
              apne:[5,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:4,finger:3},{streng:2,band:2,finger:2}],
              apne:[5,1], dempet:[6] }
          ]},
  'Eadd9':{ fullt:'Eadd9', losninger:[
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:2,finger:3},{streng:3,band:1,finger:1},{streng:1,band:2,finger:4}],
              apne:[6,2], dempet:[] }
          ]},
  'Gadd9':{ fullt:'Gadd9', losninger:[
            { grep:[{streng:6,band:3,finger:2},{streng:5,band:2,finger:1},{streng:3,band:2,finger:3},{streng:1,band:3,finger:4}],
              apne:[4,2], dempet:[] }
          ]},
  'Fadd9':{ fullt:'Fadd9', losninger:[
            { grep:[{streng:4,band:3,finger:3},{streng:3,band:2,finger:2},{streng:2,band:1,finger:1},{streng:1,band:3,finger:4}],
              apne:[], dempet:[6,5] }
          ]},

  /* --- sus --- */
  'Asus2':{ fullt:'Asus2', losninger:[
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:2,finger:2}], apne:[5,2,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:2},{streng:3,band:2,finger:3}], apne:[5,2,1], dempet:[6] }
          ]},
  'Asus4':{ fullt:'Asus4', losninger:[
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:2,finger:2},{streng:2,band:3,finger:3}],
              apne:[5,1], dempet:[6] },
            { grep:[{streng:4,band:2,finger:1},{streng:3,band:2,finger:2},{streng:2,band:3,finger:4}],
              apne:[5,1], dempet:[6] }
          ]},
  'Dsus2':{ fullt:'Dsus2', losninger:[
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:3}], apne:[4,1], dempet:[6,5] },
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:2}], apne:[4,1], dempet:[6,5] }
          ]},
  'Dsus4':{ fullt:'Dsus4', losninger:[
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:2},{streng:1,band:3,finger:3}],
              apne:[4], dempet:[6,5] },
            { grep:[{streng:3,band:2,finger:1},{streng:2,band:3,finger:3},{streng:1,band:3,finger:4}],
              apne:[4], dempet:[6,5] }
          ]},
  'Esus4':{ fullt:'Esus4', losninger:[
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:2,finger:2},{streng:3,band:2,finger:3}],
              apne:[6,2,1], dempet:[] },
            { grep:[{streng:5,band:2,finger:2},{streng:4,band:2,finger:3},{streng:3,band:2,finger:4}],
              apne:[6,2,1], dempet:[] }
          ]},
  'Gsus4':{ fullt:'Gsus4', losninger:[
            { grep:[{streng:6,band:3,finger:2},{streng:5,band:3,finger:3},{streng:2,band:1,finger:1},{streng:1,band:3,finger:4}],
              apne:[4,3], dempet:[] }
          ]},

  /* --- forminskede (dim) --- */
  'Edim':{ fullt:'Edim',  losninger:[
            { grep:[{streng:5,band:1,finger:1},{streng:4,band:2,finger:2}], apne:[6,3], dempet:[2,1] }
          ]},
  'Adim':{ fullt:'Adim',  losninger:[
            { grep:[{streng:4,band:1,finger:1},{streng:3,band:2,finger:3},{streng:2,band:1,finger:2}],
              apne:[5], dempet:[6,1] }
          ]},
  'Ddim':{ fullt:'Ddim',  losninger:[
            { grep:[{streng:3,band:1,finger:1},{streng:2,band:3,finger:3},{streng:1,band:1,finger:2}],
              apne:[4], dempet:[6,5] }
          ]},
  'Bdim':{ fullt:'Bdim',  losninger:[
            { grep:[{streng:5,band:2,finger:1},{streng:4,band:3,finger:2},{streng:3,band:4,finger:4},{streng:2,band:3,finger:3}],
              apne:[], dempet:[6,1] }
          ]}
};

const SANGER = [
  { tittel:'Blues for Cathrine', gruppe:'Sanger', akkorder:['E','A','B7'] },
  { tittel:'Egenvalgt sang (Em – C – D – G)', gruppe:'Sanger', akkorder:['Em','C','D','G'] },

  { tittel:'De første åpne grepene',   gruppe:'Øvingssett', akkorder:['Em','Am','D','G'] },
  { tittel:'Åpne durakkorder',         gruppe:'Øvingssett', akkorder:['C','A','G','E','D','F'] },
  { tittel:'Åpne mollakkorder',        gruppe:'Øvingssett', akkorder:['Am','Em','Dm'] },
  { tittel:'Åpne septimakkorder',      gruppe:'Øvingssett', akkorder:['E7','A7','B7','C7','D7','G7','Em7','Am7','Dm7'] },
  { tittel:'Åpne maj7-akkorder',       gruppe:'Øvingssett', akkorder:['Cmaj7','Amaj7','Dmaj7','Emaj7','Fmaj7','Gmaj7'] },
  { tittel:'Åpne add9-akkorder',       gruppe:'Øvingssett', akkorder:['Cadd9','Aadd9','Eadd9','Gadd9','Fadd9'] },
  { tittel:'Sus-akkorder',             gruppe:'Øvingssett', akkorder:['Asus2','Asus4','Dsus2','Dsus4','Esus4','Gsus4'] },
  { tittel:'Forminskede akkorder (dim)', gruppe:'Øvingssett', akkorder:['Edim','Adim','Ddim','Bdim'] }
];

/* ========================================================================= */

const FINGRE = [
  { nr:1, navn:'Pekefinger' },
  { nr:2, navn:'Langfinger' },
  { nr:3, navn:'Ringfinger' },
  { nr:4, navn:'Lillefinger' }
];

// venstre → høyre i skjemaet: streng 6, 5, 4, 3, 2, 1
const STRENGER = [
  { nr:6, navn:'E', midi:40 },
  { nr:5, navn:'A', midi:45 },
  { nr:4, navn:'D', midi:50 },
  { nr:3, navn:'G', midi:55 },
  { nr:2, navn:'B', midi:59 },
  { nr:1, navn:'E', midi:64 }
];
const BAND_ANTALL = 4;

/* ---- toner ----
   Vi bruker B, ikke H — det er B elevene møter når de søker opp sanger på nett. */
const TONENAVN = ['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const GRUNNTONE_PC = { C:0, D:2, E:4, F:5, G:7, A:9, B:11, H:11 };
const AKKORDTYPER = {
  ''     : [[0,'grunntone'],[4,'stor ters'],[7,'kvint']],
  'm'    : [[0,'grunntone'],[3,'liten ters'],[7,'kvint']],
  '7'    : [[0,'grunntone'],[4,'stor ters'],[7,'kvint'],[10,'liten septim']],
  'm7'   : [[0,'grunntone'],[3,'liten ters'],[7,'kvint'],[10,'liten septim']],
  'maj7' : [[0,'grunntone'],[4,'stor ters'],[7,'kvint'],[11,'stor septim']],
  'add9' : [[0,'grunntone'],[2,'none'],[4,'stor ters'],[7,'kvint']],
  'sus2' : [[0,'grunntone'],[2,'sekund'],[7,'kvint']],
  'sus4' : [[0,'grunntone'],[5,'kvart'],[7,'kvint']],
  'dim'  : [[0,'grunntone'],[3,'liten ters'],[6,'forminsket kvint']]
};

function akkordAnalyse(navn){
  const m = navn.match(/^([A-H])([#b♯♭]?)(.*)$/);
  if(!m) return null;
  let pc = GRUNNTONE_PC[m[1]];
  if(m[2]==='#'||m[2]==='♯') pc = (pc+1)%12;
  if(m[2]==='b'||m[2]==='♭') pc = (pc+11)%12;
  const type = AKKORDTYPER[m[3]] || AKKORDTYPER[''];
  return {
    grunnPc: pc,
    toner: type.map(([iv,rolle]) => ({ pc:(pc+iv)%12, navn:TONENAVN[(pc+iv)%12], rolle }))
  };
}

/* Hvilke strenger klinger nå, og hvilken tone gir de? */
function klingende(){
  return STRENGER.map(st=>{
    if(marks[st.nr]==='X') return { st, tone:null, band:null };
    const paaStrengen = dots.filter(d=>d.streng===st.nr);
    if(paaStrengen.length){
      const band = Math.max(...paaStrengen.map(d=>d.band));
      const pc = (st.midi + band) % 12;
      return { st, tone:{ pc, navn:TONENAVN[pc] }, band };
    }
    if(marks[st.nr]==='O'){
      const pc = st.midi % 12;
      return { st, tone:{ pc, navn:TONENAVN[pc] }, band:0 };
    }
    return { st, tone:null, band:null };
  });
}

/* ---------- geometri ---------- */
const X0=70, Y0=118, SG=46, FG=62, R=19;
const xOf = i => X0 + i*SG;
const yFret = f => Y0 + f*FG;
const yDot  = f => Y0 + (f-0.5)*FG;
const colOf = strengNr => STRENGER.findIndex(s => s.nr === strengNr);

/* =========================  TILSTAND  ========================= */
let sangIdx = 0;
let oppgaveIdx = 0;
let dots = [];            // {streng, band, finger, status}
let marks = {};           // strengNr -> 'O' | 'X'  (+ status i markStatus)
let markStatus = {};
let verktoy = { type:'finger', finger:1 };
let forsok = 0;
let fasitVist = false;
let hintVist = [];        // hint eleven har bedt om, ett om gangen
let lost = [];            // hvilke oppgaver som er klart
let cursor = { col:0, row:1 };   // row 0 = O/X-rad, 1..4 = bånd
let visToner = true;

const $ = id => document.getElementById(id);

/* =========================  LYD  ========================= */
let actx = null;
const bufCache = new Map();
function ctx(){
  if(!actx) actx = new (window.AudioContext||window.webkitAudioContext)();
  if(actx.state === 'suspended') actx.resume();
  return actx;
}
function bufferFor(freq){
  const c = ctx(), key = Math.round(freq*10);
  if(bufCache.has(key)) return bufCache.get(key);
  const sr = c.sampleRate, dur = 2.4, len = Math.floor(sr*dur);
  const N = Math.max(2, Math.round(sr/freq));
  const buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0);
  let prev = 0;
  for(let i=0;i<N;i++){ const w = Math.random()*2-1; prev = (w + prev)*0.5; d[i] = prev; }
  const damp = 0.9965;
  for(let i=N;i<len;i++) d[i] = damp * 0.5 * (d[i-N] + d[i-N+1]);
  const fade = Math.min(4000, len);
  for(let i=0;i<fade;i++) d[len-1-i] *= i/fade;
  bufCache.set(key, buf);
  return buf;
}
function pluck(freq, at, vol){
  const c = ctx();
  const src = c.createBufferSource(); src.buffer = bufferFor(freq);
  const lp = c.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value = 3600;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at+0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, at+2.2);
  src.connect(lp).connect(g).connect(c.destination);
  src.start(at); src.stop(at+2.3);
  KILDER.push(src);
  if(KILDER.length > 240) KILDER.splice(0, 120);
}
let KILDER = [];
function stoppLyd(){
  KILDER.forEach(s=>{ try{ s.stop(); }catch(e){} });
  KILDER = [];
}
function strum(toner, when){
  const c = ctx(), t = when ?? c.currentTime + 0.05;
  toner.sort((a,b)=>a-b).forEach((f,i)=> pluck(f, t + i*0.038, 0.26));
}
function toneneAv(grep, apne){
  const out = [];
  grep.forEach(g => {
    const s = STRENGER.find(x=>x.nr===g.streng);
    if(s) out.push(440*Math.pow(2,(s.midi+g.band-69)/12));
  });
  (apne||[]).forEach(nr => {
    const s = STRENGER.find(x=>x.nr===nr);
    if(s) out.push(440*Math.pow(2,(s.midi-69)/12));
  });
  return out;
}

/* =========================  OPPSETT  ========================= */
function byggSangvalg(){
  const sel = $('song');
  const grupper = [...new Set(SANGER.map(s=>s.gruppe))];
  sel.innerHTML = grupper.map(g=>
    `<optgroup label="${g}">` +
    SANGER.map((s,i)=> s.gruppe===g ? `<option value="${i}">${s.tittel}</option>` : '').join('') +
    `</optgroup>`).join('');
  sel.value = String(sangIdx);
  sel.onchange = e => { sangIdx = +e.target.value; oppgaveIdx = 0; lost = []; nyOppgave(); byggChips(); };
}

function sang(){ return SANGER[sangIdx]; }
function akkordNavn(){ return sang().akkorder[oppgaveIdx]; }
function akkord(){ return AKKORDER[akkordNavn()]; }

function byggChips(){
  $('chips').innerHTML = sang().akkorder.map((navn,i)=>`
    <button class="chip" data-i="${i}" data-done="${lost.includes(i)}"
            aria-current="${i===oppgaveIdx}">
      <span class="mark" aria-hidden="true">${lost.includes(i)?'✓':''}</span>${AKKORDER[navn].fullt}
    </button>`).join('');
  $('chips').querySelectorAll('.chip').forEach(b => {
    b.onclick = () => { oppgaveIdx = +b.dataset.i; nyOppgave(); byggChips(); };
  });
}

function byggFingerknapper(){
  $('fingers').innerHTML = FINGRE.map(f=>`
    <button class="fbtn" data-finger="${f.nr}" aria-pressed="${verktoy.type==='finger'&&verktoy.finger===f.nr}">
      <span class="num" aria-hidden="true">${f.nr}</span>
      <span class="nm">${f.navn}</span>
    </button>`).join('');
  $('fingers').querySelectorAll('.fbtn').forEach(b=>{
    b.onclick = () => velgVerktoy({type:'finger', finger:+b.dataset.finger});
  });
}

function byggHand(){
  const F = [
    { nr:1, x:26,  y:56, h:118, cx:40,  cy:70 },
    { nr:2, x:58,  y:36, h:138, cx:72,  cy:50 },
    { nr:3, x:90,  y:50, h:124, cx:104, cy:64 },
    { nr:4, x:122, y:76, h:98,  cx:136, cy:90 }
  ];
  const fing = F.map(f=>`
    <g class="fing" data-finger="${f.nr}" role="button" tabindex="-1">
      <rect class="seg" x="${f.x}" y="${f.y}" width="28" height="${f.h}" rx="14"></rect>
      <circle class="tip" cx="${f.cx}" cy="${f.cy}" r="14"></circle>
      <text class="tipnum" x="${f.cx}" y="${f.cy+5}" text-anchor="middle">${f.nr}</text>
    </g>`).join('');
  $('hand').innerHTML = `
    <rect class="thumbseg" x="146" y="158" width="26" height="58" rx="13"
          transform="rotate(-45 146 158)"></rect>
    <rect class="seg" x="24" y="140" width="126" height="88" rx="26" style="pointer-events:none"></rect>
    ${fing}
    <rect class="seg" x="46" y="216" width="82" height="26" rx="10" style="pointer-events:none"></rect>`;
  $('hand').querySelectorAll('g.fing').forEach(g=>{
    g.addEventListener('click', ()=> velgVerktoy({type:'finger', finger:+g.dataset.finger}));
  });
}

function byggVerktoy(){
  document.querySelectorAll('#tools .tbtn').forEach(b=>{
    b.onclick = () => velgVerktoy({type:b.dataset.tool});
  });
}

function velgVerktoy(v){
  verktoy = v;
  document.querySelectorAll('.fbtn').forEach(b=>
    b.setAttribute('aria-pressed', String(v.type==='finger' && v.finger===+b.dataset.finger)));
  document.querySelectorAll('#tools .tbtn').forEach(b=>
    b.setAttribute('aria-pressed', String(v.type===b.dataset.tool)));
  $('hand').querySelectorAll('g.fing').forEach(g=>
    g.classList.toggle('on', v.type==='finger' && v.finger===+g.dataset.finger));
}

/* =========================  TEGNING  ========================= */
function tegn(){
  const sv = $('chart');
  let s = '';

  // strengenavn + strengenummer
  STRENGER.forEach((st,i)=>{
    s += `<text class="lbl-name" x="${xOf(i)}" y="${Y0-78}" text-anchor="middle">${st.navn}</text>`;
    s += `<text class="lbl-num"  x="${xOf(i)}" y="${Y0-58}" text-anchor="middle">${st.nr}</text>`;
  });
  s += `<text class="lbl-num" x="${X0-36}" y="${Y0-58}" text-anchor="middle">streng</text>`;

  // båndnummer
  for(let f=1; f<=BAND_ANTALL; f++)
    s += `<text class="lbl-fret" x="${X0-36}" y="${yDot(f)+5}" text-anchor="middle">${f}</text>`;

  // strenger
  STRENGER.forEach((st,i)=>{
    const w = 1.2 + (st.nr-1)*0.42;
    s += `<line class="stringline" x1="${xOf(i)}" y1="${Y0}" x2="${xOf(i)}" y2="${yFret(BAND_ANTALL)}" stroke-width="${w.toFixed(2)}"></line>`;
  });
  // båndstaver
  for(let f=1; f<=BAND_ANTALL; f++)
    s += `<line class="gridline" x1="${xOf(0)}" y1="${yFret(f)}" x2="${xOf(5)}" y2="${yFret(f)}"></line>`;
  // sadel
  s += `<line class="nut" x1="${xOf(0)}" y1="${Y0}" x2="${xOf(5)}" y2="${Y0}"></line>`;

  // O/X-rad
  STRENGER.forEach((st,i)=>{
    const y = Y0-30;
    s += `<rect class="cell" data-col="${i}" data-row="0" x="${xOf(i)-SG/2}" y="${y-16}" width="${SG}" height="32"
                tabindex="-1" role="button" aria-label="Over sadelen, streng ${st.nr}"></rect>`;
    s += `<circle class="ghost" cx="${xOf(i)}" cy="${y}" r="13"></circle>`;
    const m = marks[st.nr];
    if(m){
      const cls = markStatus[st.nr] ? ' st-'+markStatus[st.nr] : '';
      s += `<text class="mk${cls}" x="${xOf(i)}" y="${y+8}" text-anchor="middle">${m==='O'?'O':'✕'}</text>`;
    }
  });

  // klikkflater i båndene
  for(let f=1; f<=BAND_ANTALL; f++){
    STRENGER.forEach((st,i)=>{
      s += `<rect class="cell" data-col="${i}" data-row="${f}" x="${xOf(i)-SG/2}" y="${yFret(f-1)}"
                  width="${SG}" height="${FG}" tabindex="-1" role="button"
                  aria-label="Streng ${st.nr}, bånd ${f}"></rect>`;
      s += `<circle class="ghost" cx="${xOf(i)}" cy="${yDot(f)}" r="${R}"></circle>`;
    });
  }

  // fasit-ringer
  if(fasitVist){
    const l = besteLosning().losning;
    l.grep.forEach(g=>{
      const i = colOf(g.streng);
      s += `<g class="solution"><circle cx="${xOf(i)}" cy="${yDot(g.band)}" r="${R}"></circle>
            <text x="${xOf(i)}" y="${yDot(g.band)+7}" text-anchor="middle">${g.finger}</text></g>`;
    });
    STRENGER.forEach((st,i)=>{
      if(marks[st.nr]) return;
      const tegnet = (l.apne||[]).includes(st.nr) ? 'O' : (l.dempet||[]).includes(st.nr) ? '✕' : null;
      if(tegnet) s += `<g class="solution mkghost"><text x="${xOf(i)}" y="${Y0-22}" text-anchor="middle">${tegnet}</text></g>`;
    });
  }

  // hint eleven har bedt om
  hintVist.forEach(h=>{
    const i = colOf(h.streng);
    if(h.type==='grep'){
      s += `<g class="hintring"><circle cx="${xOf(i)}" cy="${yDot(h.band)}" r="${R}"></circle>
            <text x="${xOf(i)}" y="${yDot(h.band)+7}" text-anchor="middle">${h.finger}</text></g>`;
    } else {
      s += `<g class="hintring mkghost"><text x="${xOf(i)}" y="${Y0-22}" text-anchor="middle">${h.type==='O'?'O':'✕'}</text></g>`;
    }
  });

  // elevens prikker
  dots.forEach(d=>{
    const i = colOf(d.streng);
    const cls = d.status ? ' st-'+d.status : '';
    s += `<g class="dot${cls}" style="transform-origin:${xOf(i)}px ${yDot(d.band)}px">
            <circle cx="${xOf(i)}" cy="${yDot(d.band)}" r="${R}"></circle>
            <text x="${xOf(i)}" y="${yDot(d.band)+7}" text-anchor="middle">${d.finger}</text>
          </g>`;
  });

  // tonenavn under skjemaet
  if(visToner){
    const yT = yFret(BAND_ANTALL) + 34;
    const an = akkordAnalyse(akkordNavn());
    s += `<text class="lbl-num" x="${X0-36}" y="${yT-4}" text-anchor="middle">tone</text>`;
    klingende().forEach((k,i)=>{
      if(!k.tone){
        s += `<text class="tone-dim" x="${xOf(i)}" y="${yT}" text-anchor="middle">–</text>`;
      } else {
        const inn = an && an.toner.some(t=>t.pc===k.tone.pc);
        s += `<text class="tone${inn?' inn':''}" x="${xOf(i)}" y="${yT}" text-anchor="middle">${k.tone.navn}</text>`;
      }
    });
  }

  sv.setAttribute('viewBox', `0 0 340 ${visToner ? 412 : 386}`);
  sv.innerHTML = s;
  sv.querySelectorAll('.cell').forEach(c=>{
    c.addEventListener('click', ()=> trykk(+c.dataset.col, +c.dataset.row));
  });
  settCursor(cursor.col, cursor.row, false);
  tegnToner();
}

function tegnToner(){
  const el = $('tones');
  if(!visToner){ el.hidden = true; return; }
  el.hidden = false;
  const an = akkordAnalyse(akkordNavn());
  const unike = [];
  klingende().forEach(k=>{
    if(k.tone && !unike.some(u=>u.pc===k.tone.pc)) unike.push(k.tone);
  });
  const dine = unike.length
    ? unike.map(t=>{
        const rolle = an && an.toner.find(x=>x.pc===t.pc);
        return `<span class="tchip${rolle?' inn':''}">${t.navn}${rolle?`<em>${rolle.rolle}</em>`:''}</span>`;
      }).join('')
    : `<span class="tchip tom">ingenting klinger ennå</span>`;
  const mal = an ? an.toner.map(t=>`<span class="tchip mal">${t.navn}<em>${t.rolle}</em></span>`).join('') : '';
  el.innerHTML =
    `<div class="trow"><span class="tlabel">Du spiller</span><div class="tlist">${dine}</div></div>` +
    `<div class="trow"><span class="tlabel">${akkord().fullt} er bygd av</span><div class="tlist">${mal}</div></div>`;
}

function settCursor(col,row,fokuser){
  cursor = { col:Math.max(0,Math.min(5,col)), row:Math.max(0,Math.min(BAND_ANTALL,row)) };
  const sv = $('chart');
  sv.querySelectorAll('.cell').forEach(c=> c.setAttribute('tabindex','-1'));
  const c = sv.querySelector(`.cell[data-col="${cursor.col}"][data-row="${cursor.row}"]`);
  if(c){ c.setAttribute('tabindex','0'); if(fokuser) c.focus(); }
}

$('chart').addEventListener('keydown', e=>{
  const k = e.key;
  if(k==='ArrowLeft'){ settCursor(cursor.col-1, cursor.row, true); e.preventDefault(); }
  else if(k==='ArrowRight'){ settCursor(cursor.col+1, cursor.row, true); e.preventDefault(); }
  else if(k==='ArrowUp'){ settCursor(cursor.col, cursor.row-1, true); e.preventDefault(); }
  else if(k==='ArrowDown'){ settCursor(cursor.col, cursor.row+1, true); e.preventDefault(); }
  else if(k===' '||k==='Enter'){ trykk(cursor.col, cursor.row); e.preventDefault(); }
  else if(k>='1'&&k<='4'){ velgVerktoy({type:'finger', finger:+k}); e.preventDefault(); }
});

/* =========================  INTERAKSJON  ========================= */
function trykk(col, row){
  const strengNr = STRENGER[col].nr;
  nullstillStatus();

  if(row === 0){
    if(verktoy.type==='O' || verktoy.type==='X'){
      marks[strengNr] = (marks[strengNr]===verktoy.type) ? undefined : verktoy.type;
      if(!marks[strengNr]) delete marks[strengNr];
    } else if(verktoy.type==='ERASE'){
      delete marks[strengNr];
    } else {
      melding('hint','Prikker hører hjemme i båndene.',
        ['Over sadelen setter du O for løs streng eller X for streng som ikke skal spilles. Velg O eller X i verktøyfeltet først.']);
      tegn(); return;
    }
    cursor = {col,row}; tegn(); return;
  }

  const finnes = dots.findIndex(d => d.streng===strengNr && d.band===row);
  if(verktoy.type==='ERASE'){
    if(finnes>-1) dots.splice(finnes,1);
  } else if(verktoy.type==='O' || verktoy.type==='X'){
    melding('hint','O og X settes over sadelen.',['Trykk i den øverste raden, over den tykke streken.']);
    tegn(); return;
  } else {
    if(finnes>-1 && dots[finnes].finger===verktoy.finger) dots.splice(finnes,1);
    else if(finnes>-1) dots[finnes].finger = verktoy.finger;
    else dots.push({ streng:strengNr, band:row, finger:verktoy.finger });
  }
  cursor = {col,row};
  tegn();
}

function nullstillStatus(){
  dots.forEach(d=> d.status=null);
  markStatus = {};
}

/* =========================  SJEKK  ========================= */
function besteLosning(){
  let best=null, bestScore=-1;
  akkord().losninger.forEach(l=>{
    let sc = 0;
    l.grep.forEach(g=>{ if(dots.some(d=>d.streng===g.streng && d.band===g.band && d.finger===g.finger)) sc+=2;
                        else if(dots.some(d=>d.streng===g.streng && d.band===g.band)) sc+=1; });
    (l.apne||[]).forEach(n=>{ if(marks[n]==='O') sc+=1; });
    (l.dempet||[]).forEach(n=>{ if(marks[n]==='X') sc+=1; });
    if(sc>bestScore){ bestScore=sc; best=l; }
  });
  return { losning:best, score:bestScore };
}

function sjekk(){
  if(dots.length===0 && Object.keys(marks).length===0){
    melding('hint','Skjemaet er tomt.',['Velg en finger først, og trykk der prikken skal stå.']);
    return;
  }
  forsok++;
  const l = besteLosning().losning;
  const brukt = new Set();

  let riktig=0, nesten=0, feil=0;
  dots.forEach(d=>{
    const exact = l.grep.find((g,gi)=> !brukt.has(gi) && g.streng===d.streng && g.band===d.band && g.finger===d.finger);
    if(exact){ brukt.add(l.grep.indexOf(exact)); d.status='ok'; riktig++; return; }
    const sted = l.grep.find((g,gi)=> !brukt.has(gi) && g.streng===d.streng && g.band===d.band);
    if(sted){ brukt.add(l.grep.indexOf(sted)); d.status='near'; nesten++; return; }
    d.status='bad'; feil++;
  });
  const mangler = l.grep.length - (riktig + nesten);

  // O og X
  let mFeil=0, mMangler=0;
  markStatus = {};
  STRENGER.forEach(st=>{
    const skalO = (l.apne||[]).includes(st.nr);
    const skalX = (l.dempet||[]).includes(st.nr);
    const har = marks[st.nr];
    if(har){
      const ok = (har==='O' && skalO) || (har==='X' && skalX);
      markStatus[st.nr] = ok ? 'ok' : 'bad';
      if(!ok) mFeil++;
    } else if(skalO || skalX) mMangler++;
  });

  const alt = feil===0 && nesten===0 && mangler===0 && mFeil===0 && mMangler===0;
  if(alt) fasitVist = false;
  tegn();
  $('attempts').textContent = `Forsøk ${forsok}`;

  if(alt){
    if(!lost.includes(oppgaveIdx)) lost.push(oppgaveIdx);
    byggChips();
    melding('ok', `Riktig — ${akkord().fullt} sitter.`,
      ['Alle prikkene står på rett streng og rett bånd, med rett finger. Hør hvordan grepet klinger.',
       ...(hintVist.length ? [`Du brukte ${tall(hintVist.length)} hint. Prøv grepet en gang til uten.`] : [])]);
    strum(toneneAv(l.grep, l.apne));
    const alleKlart = lost.length === sang().akkorder.length;
    $('next').hidden = alleKlart;
    if(alleKlart) visFerdig();
    $('reveal').hidden = true;
    $('reveal').textContent = 'Vis fasit';
    fasitVist = false;
    return;
  }

  const punkter = [];
  if(riktig) punkter.push(`${tall(riktig)} ${ordPrikk(riktig)} står på rett streng og bånd med rett finger.`);
  if(nesten) punkter.push(`${tall(nesten)} ${ordPrikk(nesten)} står på rett sted, men med feil finger — se på nummeret i den gule prikken.`);
  if(feil)   punkter.push(`${tall(feil)} ${ordPrikk(feil)} står på feil streng eller feil bånd.`);
  if(mangler)punkter.push(`Du mangler ${tall(mangler)} ${ordPrikk(mangler)}.`);
  if(mFeil)  punkter.push(`${tall(mFeil)} ${mFeil===1?'markering':'markeringer'} over sadelen er feil.`);
  if(mMangler)punkter.push(`Du mangler ${tall(mMangler)} ${mMangler===1?'markering':'markeringer'} over sadelen (O eller X).`);

  const dobbel = tellDobleFingre();
  if(dobbel) punkter.push(`Du har brukt ${dobbel} på to steder. I dette grepet skal hver finger brukes én gang.`);

  melding('no', riktig>0 ? 'På god vei.' : 'Ikke helt ennå.', punkter);
  $('reveal').hidden = false;
}

function tellDobleFingre(){
  // Noen grep (Dm7, barrégrep) bruker samme finger på flere strenger med vilje.
  const l = besteLosning().losning;
  const fasitTeller = {};
  l.grep.forEach(g=> fasitTeller[g.finger] = (fasitTeller[g.finger]||0)+1);
  const teller = {};
  dots.forEach(d=> teller[d.finger] = (teller[d.finger]||0)+1);
  const dupl = Object.keys(teller).filter(f=> teller[f]>1 && (fasitTeller[f]||0) <= 1);
  if(!dupl.length) return null;
  return dupl.map(f => FINGRE[f-1].navn.toLowerCase()).join(' og ');
}

/* ---------- hint, ett steg om gangen ---------- */
function hintListe(){
  const l = besteLosning().losning;
  return [
    ...l.grep.slice().sort((a,b)=> b.streng-a.streng || a.band-b.band)
        .map(g=>({ type:'grep', streng:g.streng, band:g.band, finger:g.finger })),
    ...(l.apne||[]).slice().sort((a,b)=>b-a).map(nr=>({ type:'O', streng:nr })),
    ...(l.dempet||[]).slice().sort((a,b)=>b-a).map(nr=>({ type:'X', streng:nr }))
  ];
}
const hintNokkel = it => `${it.type}-${it.streng}-${it.band||0}`;
function harAlt(it){
  return it.type==='grep'
    ? dots.some(d=> d.streng===it.streng && d.band===it.band && d.finger===it.finger)
    : marks[it.streng]===it.type;
}
function oppdaterHintKnapp(){
  $('hint').textContent = hintVist.length ? `Hint (${hintVist.length} brukt)` : 'Hint';
}
function gieHint(){
  const items = hintListe();
  const vist = new Set(hintVist.map(hintNokkel));
  const neste = items.find(it => !vist.has(hintNokkel(it)) && !harAlt(it));
  if(!neste){
    const igjen = items.filter(it => !vist.has(hintNokkel(it)));
    melding('hint', igjen.length ? 'Du trenger ikke flere hint.' : 'Hele grepet er vist.',
      [igjen.length
        ? 'Resten står allerede riktig på skjemaet. Trykk «Sjekk svar».'
        : 'Nå står alt på skjemaet. Nullstill og bygg grepet på nytt uten hint.']);
    return;
  }
  hintVist.push(neste);
  const tekst = neste.type==='grep'
    ? `${FINGRE[neste.finger-1].navn} skal stå på streng ${neste.streng}, i bånd ${neste.band}.`
    : neste.type==='O'
      ? `Streng ${neste.streng} skal klinge løst. Sett O over sadelen.`
      : `Streng ${neste.streng} skal ikke spilles. Sett X over sadelen.`;
  melding('hint', `Hint ${hintVist.length} av ${items.length}`,
    [tekst, 'Den gule ringen på skjemaet viser hvor.']);
  tegn();
  oppdaterHintKnapp();
}

const TALLORD = ['null','én','to','tre','fire','fem','seks'];
const tall = n => TALLORD[n] || String(n);
const ordPrikk = n => n===1 ? 'prikk' : 'prikker';

function melding(type, tittel, punkter){
  const el = $('feedback');
  el.className = 'feedback ' + (type==='ok'?'ok':type==='no'?'no':'hint');
  el.innerHTML = `<strong>${tittel}</strong>` +
    (punkter && punkter.length ? `<ul>${punkter.map(p=>`<li>${p}</li>`).join('')}</ul>` : '');
}

/* =========================  OPPGAVEFLYT  ========================= */
function nyOppgave(){
  dots = []; marks = {}; markStatus = {};
  forsok = 0; fasitVist = false; hintVist = [];
  oppdaterHintKnapp();
  cursor = { col:0, row:1 };
  $('chordName').textContent = akkord().fullt;
  $('attempts').textContent = '';
  $('reveal').hidden = true;
  $('reveal').textContent = 'Vis fasit';
  $('next').hidden = true;
  $('doneBanner').hidden = true;
  melding('hint','Velg en finger, og trykk der den skal stå.',
    ['Husk O for løse strenger og X for strenger som ikke skal spilles.']);
  tegn();
}

function visFasit(){
  fasitVist = !fasitVist;
  $('reveal').textContent = fasitVist ? 'Skjul fasit' : 'Vis fasit';
  if(!fasitVist){
    melding('hint','Fasiten er skjult.',['Bygg grepet på nytt av hukommelsen, og sjekk svaret.']);
    tegn(); return;
  }
  const l = besteLosning().losning;
  melding('hint', `Fasit for ${akkord().fullt}`, [
    'De stiplede ringene viser hvor prikkene skal stå, og tallet inni ringen er fingeren.',
    'De grønne O- og X-tegnene over sadelen viser hvilke strenger som skal klinge løst, og hvilke du ikke skal spille.',
    'Skjul fasiten og bygg grepet på nytt når du har sett på det.'
  ]);
  tegn();
  strum(toneneAv(l.grep, l.apne));
}

function visFerdig(){
  const b = $('doneBanner');
  $('doneTitle').textContent = `${sang().tittel} — alle grepene sitter`;
  $('doneText').textContent = `Du har bygd ${sang().akkorder.map(n=>AKKORDER[n].fullt).join(', ')} riktig.`;
  b.hidden = false;
  b.scrollIntoView({behavior:'smooth', block:'nearest'});
}

function spillMitt(){
  const apne = Object.keys(marks).filter(n=>marks[n]==='O').map(Number);
  const toner = toneneAv(dots, apne);
  if(!toner.length){ melding('hint','Ingenting å spille ennå.',['Sett minst én prikk, eller merk en løs streng med O.']); return; }
  strum(toner);
}

function spillRekka(){
  const c = ctx();
  let t = c.currentTime + 0.1;
  sang().akkorder.forEach(navn=>{
    const l = AKKORDER[navn].losninger[0];
    strum(toneneAv(l.grep, l.apne), t);
    t += 1.5;
  });
}

/* =========================================================================
   GRIPEBRETTET — fyll ut tonene, sudoku-stil
   Nivåene bestemmer hvilke bånd som er ferdig utfylt som holdepunkter.
   ========================================================================= */

const NIVAAER = [
  { id:1, navn:'Nivå 1', hint:'løse strenger + båndmerkene', gitt:[0,3,5,7,9,12] },
  { id:2, navn:'Nivå 2', hint:'løse strenger + oktaven',     gitt:[0,12] },
  { id:3, navn:'Nivå 3', hint:'bare løse strenger',          gitt:[0] },
  { id:4, navn:'Nivå 4', hint:'blankt brett',                gitt:[] }
];
const OMFANG = [ {band:5, navn:'0–5'}, {band:7, navn:'0–7'}, {band:12, navn:'0–12'} ];
const TONENAVN_B = ['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
const BOKSTAV_PC = { a:9, b:11, c:0, d:2, e:4, f:5, g:7 };

let nivaa = 1, maksBand = 12;
let brettSvar = {};        // "rad_bånd" -> tonetrinn 0–11
let brettStatus = {};      // "rad_bånd" -> 'ok' | 'bad'
let brettFasitVist = false;
let valgtPc = 0;
let brettVisker = false;
let brukKryss = true;
let brettLydPaa = true;
let bcur = { r:0, f:0 };

const toneNavn   = pc => (brukKryss ? TONENAVN : TONENAVN_B)[pc];
const fasitPc    = (r,f) => (STRENGER[r].midi + f) % 12;
const gitteBand  = () => NIVAAER.find(n=>n.id===nivaa).gitt;
const erGitt     = f => gitteBand().includes(f);
const brettFreq  = (r,f) => 440*Math.pow(2,(STRENGER[r].midi + f - 69)/12);

/* geometri */
const BX0=46, BNUT=104, BFW=62, BY0=40, BRH=50;
const bx = f => f===0 ? BX0 : BNUT + (f-1)*BFW;
const bw = f => f===0 ? BNUT-BX0 : BFW;
const by = r => BY0 + r*BRH;

/* ---------- piano som tonevelger ---------- */
function tegnPiano(){
  const WW=44, WH=112, BW=28, BH=70;
  const hvite = [0,2,4,5,7,9,11];
  const svarte = [{pc:1,i:1},{pc:3,i:2},{pc:6,i:4},{pc:8,i:5},{pc:10,i:6}];
  let s='';
  hvite.forEach((pc,i)=>{
    s += `<g class="key${(!brettVisker&&valgtPc===pc)?' on':''}" data-pc="${pc}" role="button" tabindex="0" aria-label="Tonen ${TONENAVN[pc]}">
            <rect class="wk" x="${i*WW+2}" y="8" width="${WW-4}" height="${WH}" rx="6"></rect>
            <text class="wl" x="${i*WW+WW/2}" y="${WH-4}" text-anchor="middle">${TONENAVN[pc]}</text>
          </g>`;
  });
  svarte.forEach(k=>{
    const cx = k.i*WW;
    s += `<g class="key${(!brettVisker&&valgtPc===k.pc)?' on':''}" data-pc="${k.pc}" role="button" tabindex="0" aria-label="Tonen ${toneNavn(k.pc)}">
            <rect class="bk" x="${cx-BW/2}" y="8" width="${BW}" height="${BH}" rx="5"></rect>
            <text class="bl" x="${cx}" y="${BH-1}" text-anchor="middle" style="font-size:11px">${toneNavn(k.pc)}</text>
          </g>`;
  });
  $('piano').innerHTML = s;
  $('piano').querySelectorAll('g.key').forEach(g=>{
    const velg = () => { valgtPc = +g.dataset.pc; brettVisker = false;
                         $('brettErase').setAttribute('aria-pressed','false');
                         if(brettLydPaa) pluck(440*Math.pow(2,((60+valgtPc)-69)/12), ctx().currentTime+0.02, 0.22);
                         tegnPiano(); };
    g.addEventListener('click', velg);
    g.addEventListener('keydown', e=>{ if(e.key===' '||e.key==='Enter'){ velg(); e.preventDefault(); } });
  });
}

/* ---------- brettet ---------- */
function tegnBrett(){
  const sv = $('brett');
  const hoyre = BNUT + maksBand*BFW;
  sv.setAttribute('viewBox', `0 0 ${hoyre+14} ${BY0 + 6*BRH + 12}`);
  sv.style.minWidth = (maksBand<=5 ? 300 : maksBand<=7 ? 420 : 660) + 'px';
  let s = '';

  // cellebakgrunner
  for(let r=0;r<6;r++) for(let f=0;f<=maksBand;f++){
    const k = r+'_'+f;
    let cls = '';
    if(erGitt(f)) cls = ' given';
    else if(brettStatus[k]) cls = ' ' + brettStatus[k];
    s += `<rect class="cellbg${cls}" x="${bx(f)}" y="${by(r)}" width="${bw(f)}" height="${BRH}"></rect>`;
  }

  // båndmerker
  [3,5,7,9].forEach(f=>{ if(f<=maksBand)
    s += `<circle class="inlay" cx="${bx(f)+BFW/2}" cy="${BY0+3*BRH}" r="11"></circle>`; });
  if(maksBand>=12){
    s += `<circle class="inlay" cx="${bx(12)+BFW/2}" cy="${BY0+2*BRH}" r="11"></circle>`;
    s += `<circle class="inlay" cx="${bx(12)+BFW/2}" cy="${BY0+4*BRH}" r="11"></circle>`;
  }

  // rutenett
  for(let r=0;r<=6;r++)
    s += `<line class="gridh" x1="${BX0}" y1="${by(r)}" x2="${hoyre}" y2="${by(r)}"></line>`;
  for(let f=1;f<=maksBand;f++)
    s += `<line class="gridv" x1="${BNUT+f*BFW}" y1="${BY0}" x2="${BNUT+f*BFW}" y2="${BY0+6*BRH}"></line>`;
  s += `<line class="gridv" x1="${BX0}" y1="${BY0}" x2="${BX0}" y2="${BY0+6*BRH}"></line>`;

  // strenger
  for(let r=0;r<6;r++){
    const t = 1.1 + (5-r)*0.0 + (STRENGER[r].nr-1)*0.4;
    s += `<line class="str" x1="${BX0}" y1="${by(r)+BRH/2}" x2="${hoyre}" y2="${by(r)+BRH/2}" stroke-width="${t.toFixed(2)}"></line>`;
  }
  // sadel
  s += `<line class="nutline" x1="${BNUT}" y1="${BY0}" x2="${BNUT}" y2="${BY0+6*BRH}"></line>`;

  // båndnummer og strengenummer
  for(let f=0;f<=maksBand;f++){
    const mark = [3,5,7,9,12].includes(f);
    s += `<text class="fnum${mark?' mark':''}" x="${bx(f)+bw(f)/2}" y="${BY0-13}" text-anchor="middle">${f===0?'løs':f}</text>`;
  }
  for(let r=0;r<6;r++)
    s += `<text class="snum" x="${BX0-16}" y="${by(r)+BRH/2+5}" text-anchor="middle">${STRENGER[r].nr}</text>`;

  // tonenavn
  for(let r=0;r<6;r++) for(let f=0;f<=maksBand;f++){
    const k = r+'_'+f, cx = bx(f)+bw(f)/2, cy = by(r)+BRH/2+6;
    if(erGitt(f)){
      s += `<text class="nt given" x="${cx}" y="${cy}" text-anchor="middle">${toneNavn(fasitPc(r,f))}</text>`;
    } else if(brettSvar[k]!==undefined){
      const st = brettStatus[k] ? ' '+brettStatus[k] : '';
      s += `<text class="nt${st}" x="${cx}" y="${cy}" text-anchor="middle">${toneNavn(brettSvar[k])}</text>`;
    } else if(brettFasitVist){
      s += `<text class="nt fasit" x="${cx}" y="${cy}" text-anchor="middle">${toneNavn(fasitPc(r,f))}</text>`;
    }
  }

  // klikkflater
  for(let r=0;r<6;r++) for(let f=0;f<=maksBand;f++){
    const gitt = erGitt(f);
    s += `<rect class="hit" x="${bx(f)}" y="${by(r)}" width="${bw(f)}" height="${BRH}"
                data-r="${r}" data-f="${f}" tabindex="-1" role="button"
                aria-label="Streng ${STRENGER[r].nr}, ${f===0?'løs streng':'bånd '+f}${gitt?', gitt':''}"></rect>`;
    s += `<rect class="selring${(bcur.r===r&&bcur.f===f)?' on':''}" x="${bx(f)+2}" y="${by(r)+2}"
                width="${bw(f)-4}" height="${BRH-4}" rx="7"></rect>`;
  }

  sv.innerHTML = s;
  sv.querySelectorAll('.hit').forEach(h=>{
    h.addEventListener('click', ()=> brettTrykk(+h.dataset.r, +h.dataset.f));
  });
  bSettCursor(bcur.r, bcur.f, false);
  oppdaterTeller();
}

function bSettCursor(r,f,fokuser){
  bcur = { r:Math.max(0,Math.min(5,r)), f:Math.max(0,Math.min(maksBand,f)) };
  const sv = $('brett');
  sv.querySelectorAll('.hit').forEach(h=> h.setAttribute('tabindex','-1'));
  sv.querySelectorAll('.selring').forEach(x=> x.classList.remove('on'));
  const h = sv.querySelector(`.hit[data-r="${bcur.r}"][data-f="${bcur.f}"]`);
  if(h){
    h.setAttribute('tabindex','0');
    if(h.nextElementSibling) h.nextElementSibling.classList.add('on');
    if(fokuser) h.focus();
  }
}

function brettTrykk(r,f){
  bcur = {r,f};
  if(erGitt(f)){
    if(brettLydPaa) pluck(brettFreq(r,f), ctx().currentTime+0.02, 0.26);
    tegnBrett(); bSettCursor(r,f,true); return;
  }
  const k = r+'_'+f;
  if(brettVisker || brettSvar[k]===valgtPc) delete brettSvar[k];
  else { brettSvar[k] = valgtPc; if(brettLydPaa) pluck(brettFreq(r,f), ctx().currentTime+0.02, 0.26); }
  delete brettStatus[k];
  tegnBrett();
  bSettCursor(r,f,true);
}

function settCelle(r,f,pc){
  if(erGitt(f)) return;
  const k = r+'_'+f;
  brettSvar[k] = ((pc%12)+12)%12;
  delete brettStatus[k];
  if(brettLydPaa) pluck(brettFreq(r,f), ctx().currentTime+0.02, 0.24);
  tegnBrett();
}

function oppdaterTeller(){
  const aapne = [];
  for(let r=0;r<6;r++) for(let f=0;f<=maksBand;f++) if(!erGitt(f)) aapne.push(r+'_'+f);
  const fylt = aapne.filter(k=> brettSvar[k]!==undefined).length;
  $('brettTeller').textContent = `${fylt} / ${aapne.length}`;
}

function sjekkBrett(){
  let ok=0, feil=0, tomme=0;
  brettStatus = {};
  for(let r=0;r<6;r++) for(let f=0;f<=maksBand;f++){
    if(erGitt(f)) continue;
    const k = r+'_'+f;
    if(brettSvar[k]===undefined){ tomme++; continue; }
    if(brettSvar[k]===fasitPc(r,f)){ brettStatus[k]='ok'; ok++; }
    else { brettStatus[k]='bad'; feil++; }
  }
  brettFasitVist = false;
  $('brettFasit').textContent = 'Vis fasit';
  tegnBrett();

  if(ok+feil===0){
    brettMelding('hint','Ingenting å sjekke ennå.',['Velg en tone på tangentene og trykk i en rute.']);
    return;
  }
  if(feil===0 && tomme===0){
    brettMelding('ok','Hele brettet er riktig.',
      [`Alle ${ok} rutene stemmer — fra løs streng til bånd ${maksBand}. Prøv et vanskeligere nivå.`]);
    strum([0,1,2,3,4,5].map(r=>brettFreq(r,0)));
    return;
  }
  const p = [];
  if(ok)    p.push(feil||tomme ? `${ok} ${ok===1?'rute er':'ruter er'} riktig.` : `Alle ${ok} rutene du har fylt ut er riktige.`);
  if(feil)  p.push(feil===1 ? '1 rute er feil — den er markert i rødt.' : `${feil} ruter er feil — de er markert i rødt.`);
  if(tomme) p.push(`${tomme} ${tomme===1?'rute står':'ruter står'} fortsatt tom${tomme===1?'':'me'}.`);
  if(feil)  p.push('Tips: tell halvtoner fra nærmeste holdepunkt. Husk at det ikke er noen tone mellom E og F, eller mellom B og C.');
  brettMelding(feil?'no':'hint', feil ? 'Noe stemmer ikke ennå.' : 'På god vei.', p);
  $('brettFjernFeil').hidden = feil===0;
}

function brettMelding(type, tittel, punkter){
  const el = $('brettFeedback');
  el.className = 'feedback ' + (type==='ok'?'ok':type==='no'?'no':'hint');
  el.innerHTML = `<strong>${tittel}</strong>` +
    (punkter && punkter.length ? `<ul>${punkter.map(x=>`<li>${x}</li>`).join('')}</ul>` : '');
}

function nyttBrett(){
  brettSvar = {}; brettStatus = {}; brettFasitVist = false;
  bcur = { r:0, f:erGitt(0) ? 1 : 0 };
  $('brettFasit').textContent = 'Vis fasit';
  $('brettFjernFeil').hidden = true;
  const n = NIVAAER.find(x=>x.id===nivaa);
  brettMelding('hint', `${n.navn} — ${n.hint}`, [
    nivaa===4
      ? 'Ingen holdepunkter. Du må vite hva de løse strengene heter, og telle deg fram.'
      : 'De grå rutene er gitt. Fyll ut resten ved å telle halvtoner ut fra dem.'
  ]);
  tegnBrett();
}

function byggBrettChips(){
  $('nivaaChips').innerHTML = NIVAAER.map(n=>`
    <button class="chip" data-nivaa="${n.id}" aria-current="${n.id===nivaa}">
      ${n.navn}<span class="chiphint">${n.hint}</span>
    </button>`).join('');
  $('nivaaChips').querySelectorAll('.chip').forEach(b=>{
    b.onclick = ()=>{ nivaa = +b.dataset.nivaa; byggBrettChips(); nyttBrett(); };
  });
  $('omfangChips').innerHTML = OMFANG.map(o=>`
    <button class="chip" data-band="${o.band}" aria-current="${o.band===maksBand}">${o.navn}</button>`).join('');
  $('omfangChips').querySelectorAll('.chip').forEach(b=>{
    b.onclick = ()=>{ maksBand = +b.dataset.band; byggBrettChips(); nyttBrett(); };
  });
}

$('brett').addEventListener('keydown', e=>{
  const k = e.key;
  if(k==='ArrowLeft'){ bSettCursor(bcur.r, bcur.f-1, true); e.preventDefault(); }
  else if(k==='ArrowRight'){ bSettCursor(bcur.r, bcur.f+1, true); e.preventDefault(); }
  else if(k==='ArrowUp'){ bSettCursor(bcur.r-1, bcur.f, true); e.preventDefault(); }
  else if(k==='ArrowDown'){ bSettCursor(bcur.r+1, bcur.f, true); e.preventDefault(); }
  else if(k===' '||k==='Enter'){ brettTrykk(bcur.r, bcur.f); bSettCursor(bcur.r,bcur.f,true); e.preventDefault(); }
  else if(k==='Backspace'||k==='Delete'){
    delete brettSvar[bcur.r+'_'+bcur.f]; delete brettStatus[bcur.r+'_'+bcur.f];
    tegnBrett(); bSettCursor(bcur.r,bcur.f,true); e.preventDefault();
  }
  else if(BOKSTAV_PC[k.toLowerCase()]!==undefined && k.length===1){
    settCelle(bcur.r, bcur.f, BOKSTAV_PC[k.toLowerCase()]);
    bSettCursor(bcur.r,bcur.f,true); e.preventDefault();
  }
  else if(k==='+'||k==='-'){
    const key = bcur.r+'_'+bcur.f;
    if(brettSvar[key]!==undefined){
      settCelle(bcur.r, bcur.f, brettSvar[key] + (k==='+'?1:-1));
      bSettCursor(bcur.r,bcur.f,true);
    }
    e.preventDefault();
  }
});

/* =========================================================================
   AKKORDJAKTEN — samme akkord, mange steder på halsen
   ========================================================================= */

const JBAND = 12, JMAAL = 3;
const PRESETT = {
  vanlige:['E','A','D','G','C','Am','Em','Dm'],
  blues  :['E','A','B'],
  alle   :[...TONENAVN, ...TONENAVN.map(n=>n+'m')],
  ingen  :[]
};

let jValgt = [...PRESETT.vanlige];
let jIdx = 0;
let jFunnet = {};        // akkordnavn -> [{sig, bass}]
/* To uavhengige gripebrett deler samme tegnemotor: ett i Akkordvinduet (fri
   utforsking, ingen oppgave) og ett i Akkordjakten. S peker på det aktive. */
function nyttBrett(svgId, vinduId, fri){
  return { dots:{}, barre:null, merker:{}, verktoy:'grep', visToner:true,
           cur:{ r:0, f:1 }, svg:svgId, vindu:vinduId, fri:!!fri };
}
const friS  = nyttBrett('fri',  'friVindu',    true);
const jaktS = nyttBrett('jakt', 'akkordvindu', false);
let S = jaktS;

const jFullt   = k => (k.endsWith('m') ? k.slice(0,-1)+'-moll' : k+'-dur');
const jToner   = k => akkordAnalyse(k).toner;
/* På halsen ligger streng 1 (høy E) øverst og streng 6 (dyp E) nederst — som i tabulatur. */
const jRad     = r => STRENGER[5-r];
const radAv    = nr => nr - 1;
/* Egen, romsligere geometri for jakten — tonenavnene skal ligge innfelt i halsen
   uten å kollidere med hverandre eller med fingrene du setter. */
const JFW = 72, JRH = 58, JY0 = 44, JKOL = 92;
const jx = f => f===0 ? BX0 : BNUT + (f-1)*JFW;
const jw = f => f===0 ? BNUT-BX0 : JFW;
const jy = r => JY0 + r*JRH;
const jHoyre = () => BNUT + JBAND*JFW;

/* hvilke strenger klinger, og på hvilket bånd */
function jKlang(){
  return STRENGER.map(st=>{
    const nr = st.nr;
    if(S.merker[nr]==='X') return { nr, band:null };
    const dot = S.dots[nr];
    const dekket = S.barre && nr<=S.barre.fra && nr>=S.barre.til;
    let band = null;
    if(dot!==undefined && dekket) band = Math.max(dot, S.barre.band);
    else if(dot!==undefined)      band = dot;
    else if(dekket)               band = S.barre.band;
    else if(S.merker[nr]==='O')    band = 0;
    if(band===null) return { nr, band:null };
    return { nr, band, midi:st.midi+band, pc:(st.midi+band)%12, freq:440*Math.pow(2,(st.midi+band-69)/12) };
  });
}
const jSignatur = () => jKlang().map(x=> x.band===null ? 'x' : x.band).join('-');
const jTomt     = () => Object.keys(S.dots).length===0 && !S.barre && Object.keys(S.merker).length===0;

/* Hvilken rute eier hva? Hver rute tegner nøyaktig én ting, så ingenting
   legger seg oppå noe annet. */
function ruteInnhold(r, f){
  const nr = jRad(r).nr;
  if(S.dots[nr] === f) return 'prikk';
  if(S.barre && S.barre.band === f && nr <= S.barre.fra && nr >= S.barre.til
     && !(S.dots[nr] !== undefined && S.dots[nr] > f)) return 'barre';
  if(f === 0 && S.merker[nr]) return 'merke';
  return 'tone';
}

/* ---------- tegning ---------- */
function tegnJakt(){
  const sv = $(S.svg);
  const h = jHoyre();
  sv.setAttribute('viewBox', `0 0 ${h+JKOL} ${JY0 + 6*JRH + 14}`);
  sv.style.minWidth = '860px';
  const klang = jKlang();
  /* I jakten lyser oppgavens toner opp. I Akkordvinduet lyser tonene du
     faktisk spiller opp — overalt ellers de finnes på halsen. */
  const merkede = S.fri
    ? new Set(klang.filter(k=>k.band!==null).map(k=>k.pc))
    : new Set((jValgt.length ? jToner(jValgt[jIdx]) : []).map(t=>t.pc));
  const erAkkordtone = pc => merkede.has(pc);
  let s = '';

  // båndmerker, innfelt i treverket
  [3,5,7,9].forEach(f=> s += `<circle class="inlay" cx="${jx(f)+JFW/2}" cy="${JY0+3*JRH}" r="13"></circle>`);
  s += `<circle class="inlay" cx="${jx(12)+JFW/2}" cy="${JY0+2*JRH}" r="13"></circle>`;
  s += `<circle class="inlay" cx="${jx(12)+JFW/2}" cy="${JY0+4*JRH}" r="13"></circle>`;

  // rutenett
  for(let r=0;r<=6;r++) s += `<line class="gridh" x1="${BX0}" y1="${jy(r)}" x2="${h}" y2="${jy(r)}"></line>`;
  for(let f=1;f<=JBAND;f++) s += `<line class="gridv" x1="${BNUT+f*JFW}" y1="${JY0}" x2="${BNUT+f*JFW}" y2="${JY0+6*JRH}"></line>`;
  s += `<line class="gridv" x1="${BX0}" y1="${JY0}" x2="${BX0}" y2="${JY0+6*JRH}"></line>`;
  for(let r=0;r<6;r++){
    const t = 1.1 + (jRad(r).nr-1)*0.4;
    s += `<line class="str" x1="${BX0}" y1="${jy(r)+JRH/2}" x2="${h}" y2="${jy(r)+JRH/2}" stroke-width="${t.toFixed(2)}"></line>`;
  }
  s += `<line class="nutline" x1="${BNUT}" y1="${JY0}" x2="${BNUT}" y2="${JY0+6*JRH}"></line>`;

  // nummer
  for(let f=0;f<=JBAND;f++){
    const mark = [3,5,7,9,12].includes(f);
    s += `<text class="fnum${mark?' mark':''}" x="${jx(f)+jw(f)/2}" y="${JY0-14}" text-anchor="middle">${f===0?'løs':f}</text>`;
  }
  for(let r=0;r<6;r++)
    s += `<text class="snum" x="${BX0-16}" y="${jy(r)+JRH/2+5}" text-anchor="middle">${jRad(r).nr}</text>`;
  s += `<text class="kolonnetittel" x="${h+JKOL/2}" y="${JY0-14}" text-anchor="middle">KLINGER</text>`;

  // tonenavnene, innfelt i gripebrettet
  if(S.visToner){
    for(let r=0;r<6;r++) for(let f=0;f<=JBAND;f++){
      if(ruteInnhold(r,f) !== 'tone') continue;
      const pc = (jRad(r).midi + f) % 12;
      const cx = jx(f)+jw(f)/2, cy = jy(r)+JRH/2;
      const inn = erAkkordtone(pc);
      s += `<g class="grav${inn?' akk':''}">` +
           (inn ? `<ellipse class="perle" cx="${cx}" cy="${cy}" rx="26" ry="17"></ellipse>` : '') +
           `<text class="grav-lys" x="${cx}" y="${cy+9.4}" text-anchor="middle">${toneNavn(pc)}</text>` +
           `<text class="grav-tekst" x="${cx}" y="${cy+7.8}" text-anchor="middle">${toneNavn(pc)}</text></g>`;
    }
  }

  // barré
  if(S.barre){
    const rA = radAv(S.barre.fra), rB = radAv(S.barre.til);
    const y1 = jy(Math.min(rA,rB)) + JRH/2 - 19;
    const y2 = jy(Math.max(rA,rB)) + JRH/2 + 19;
    s += `<rect class="barre" x="${jx(S.barre.band)+9}" y="${y1}" width="${JFW-18}" height="${y2-y1}" rx="13"></rect>`;
    if(S.visToner) for(let nr=S.barre.til; nr<=S.barre.fra; nr++){
      const r = radAv(nr);
      if(ruteInnhold(r, S.barre.band) !== 'barre') continue;
      const pc = (jRad(r).midi+S.barre.band)%12;
      s += `<text class="grepnavn" x="${jx(S.barre.band)+JFW/2}" y="${jy(r)+JRH/2+6.5}" text-anchor="middle">${toneNavn(pc)}</text>`;
    }
  }

  // fingrene du har satt
  Object.entries(S.dots).forEach(([nr,f])=>{
    const r = radAv(+nr), pc = (jRad(r).midi + +f)%12;
    const cx = jx(+f)+jw(+f)/2, cy = jy(r)+JRH/2;
    s += `<circle class="dot2" cx="${cx}" cy="${cy}" r="21"></circle>`;
    if(S.visToner) s += `<text class="grepnavn" x="${cx}" y="${cy+6.5}" text-anchor="middle">${toneNavn(pc)}</text>`;
  });

  // O og X i løs-kolonnen
  for(let r=0;r<6;r++){
    const m = S.merker[jRad(r).nr];
    if(m) s += `<text class="mark2" x="${jx(0)+jw(0)/2}" y="${jy(r)+JRH/2+8}" text-anchor="middle">${m==='O'?'O':'✕'}</text>`;
  }

  // klangkolonne
  for(let r=0;r<6;r++){
    const k = klang.find(x=>x.nr===jRad(r).nr);
    const cx = h + JKOL/2, cy = jy(r)+JRH/2+6;
    if(k.band===null){ s += `<text class="klang" x="${cx}" y="${cy}" text-anchor="middle" opacity=".4">–</text>`; continue; }
    s += `<text class="klang${erAkkordtone(k.pc)?' akk':''}" x="${cx}" y="${cy}" text-anchor="middle">${toneNavn(k.pc)}</text>`;
  }

  // klikkflater
  for(let r=0;r<6;r++) for(let f=0;f<=JBAND;f++){
    s += `<rect class="hit" x="${jx(f)}" y="${jy(r)}" width="${jw(f)}" height="${JRH}"
                data-r="${r}" data-f="${f}" tabindex="-1" role="button"
                aria-label="Streng ${jRad(r).nr}, ${f===0?'løs streng':'bånd '+f}"></rect>`;
    s += `<rect class="selring${(S.cur.r===r&&S.cur.f===f)?' on':''}" x="${jx(f)+3}" y="${jy(r)+3}"
                width="${jw(f)-6}" height="${JRH-6}" rx="9"></rect>`;
  }

  sv.innerHTML = s;
  sv.querySelectorAll('.hit').forEach(x=> x.addEventListener('click', ()=> jTrykk(+x.dataset.r, +x.dataset.f)));
  jSettCursor(S.cur.r, S.cur.f, false);
  if(!S.fri) tegnOppdrag();
  tegnAkkordvindu();
}

function jSettCursor(r,f,fokuser){
  S.cur = { r:Math.max(0,Math.min(5,r)), f:Math.max(0,Math.min(JBAND,f)) };
  const sv = $(S.svg);
  sv.querySelectorAll('.hit').forEach(h=> h.setAttribute('tabindex','-1'));
  sv.querySelectorAll('.selring').forEach(x=> x.classList.remove('on'));
  const hh = sv.querySelector(`.hit[data-r="${S.cur.r}"][data-f="${S.cur.f}"]`);
  if(hh){ hh.setAttribute('tabindex','0');
          if(hh.nextElementSibling) hh.nextElementSibling.classList.add('on');
          if(fokuser) hh.focus(); }
}

function jTrykk(r,f){
  const nr = jRad(r).nr;
  S.cur = {r,f};
  if(f===0){
    S.merker[nr] = S.merker[nr]==='O' ? 'X' : S.merker[nr]==='X' ? undefined : 'O';
    if(!S.merker[nr]) delete S.merker[nr]; else delete S.dots[nr];
  } else if(S.verktoy==='grep'){
    if(S.dots[nr]===f) delete S.dots[nr];
    else { S.dots[nr] = f; delete S.merker[nr]; }
  } else if(S.verktoy==='barre'){
    if(S.barre && S.barre.band===f && S.barre.fra===nr) S.barre = null;
    else { S.barre = { band:f, fra:nr, til:1 }; for(let x=1;x<=nr;x++) delete S.merker[x]; }
  } else {
    delete S.dots[nr]; delete S.merker[nr];
    if(S.barre && S.barre.band===f && nr<=S.barre.fra && nr>=S.barre.til) S.barre = null;
  }
  tegnJakt();
  jSettCursor(r,f,true);
}

/* =========================================================================
   AKKORDVINDUET — kjenner igjen akkorden du har bygd, mens du bygger den
   ========================================================================= */

const AKKORDFORMLER = [
  { s:'',        iv:[0,4,7],        no:'dur' },
  { s:'m',       iv:[0,3,7],        no:'moll' },
  { s:'5',       iv:[0,7],          no:'kraftakkord — uten ters, verken dur eller moll' },
  { s:'sus2',    iv:[0,2,7],        no:'sus2 — tersen er byttet med en sekund' },
  { s:'sus4',    iv:[0,5,7],        no:'sus4 — tersen er byttet med en kvart' },
  { s:'dim',     iv:[0,3,6],        no:'forminsket' },
  { s:'aug',     iv:[0,4,8],        no:'forstørret' },
  { s:'6',       iv:[0,4,7,9],      no:'dur med sekst' },
  { s:'m6',      iv:[0,3,7,9],      no:'moll med sekst' },
  { s:'7',       iv:[0,4,7,10],     no:'dominantseptim' },
  { s:'maj7',    iv:[0,4,7,11],     no:'stor septim' },
  { s:'m7',      iv:[0,3,7,10],     no:'mollseptim' },
  { s:'m(maj7)', iv:[0,3,7,11],     no:'moll med stor septim' },
  { s:'m7♭5',    iv:[0,3,6,10],     no:'halvforminsket' },
  { s:'dim7',    iv:[0,3,6,9],      no:'forminsket septim' },
  { s:'7sus4',   iv:[0,5,7,10],     no:'sus4 med septim' },
  { s:'7♭5',     iv:[0,4,6,10],     no:'septim med senket kvint' },
  { s:'7♯5',     iv:[0,4,8,10],     no:'septim med hevet kvint' },
  { s:'add9',    iv:[0,2,4,7],      no:'dur med none' },
  { s:'madd9',   iv:[0,2,3,7],      no:'moll med none' },
  { s:'6/9',     iv:[0,2,4,7,9],    no:'sekst og none' },
  { s:'9',       iv:[0,2,4,7,10],   no:'nonakkord' },
  { s:'m9',      iv:[0,2,3,7,10],   no:'mollnonakkord' },
  { s:'maj9',    iv:[0,2,4,7,11],   no:'stor septim med none' },
  { s:'7♭9',     iv:[0,1,4,7,10],   no:'septim med senket none' },
  { s:'7♯9',     iv:[0,3,4,7,10],   no:'septim med hevet none' },
  { s:'9sus4',   iv:[0,2,5,7,10],   no:'sus4 med septim og none' },
  { s:'11',      iv:[0,2,4,5,7,10], no:'elleveakkord' },
  { s:'m11',     iv:[0,2,3,5,7,10], no:'moll elleveakkord' },
  { s:'13',      iv:[0,2,4,7,9,10], no:'trettenakkord' },
  { s:'m13',     iv:[0,2,3,7,9,10], no:'moll trettenakkord' }
];
/* Gitarister sløyfer ofte kvinten i de store akkordene — godta det som variant. */
AKKORDFORMLER.forEach(f=>{
  f.varianter = [{ iv:f.iv, hel:true }];
  if(f.iv.length >= 4 && f.iv.includes(7)){
    const u = f.iv.filter(x=>x!==7);
    if(u.length >= 3) f.varianter.push({ iv:u, hel:false });
  }
});

function kjennAkkord(pcSet, bassPc){
  const toner = [...pcSet].sort((a,b)=>a-b);
  if(toner.length < 2) return null;
  let best = null, bestScore = -1;
  toner.forEach(rot=>{
    const iv = toner.map(p=>(p-rot+12)%12).sort((a,b)=>a-b);
    AKKORDFORMLER.forEach((f,prio)=>{
      f.varianter.forEach(v=>{
        if(v.iv.length !== iv.length) return;
        if(!v.iv.every((x,k)=> x === iv[k])) return;
        const score = (v.hel ? 8 : 0) + (rot === bassPc ? 4 : 0) + (AKKORDFORMLER.length - prio)*0.01;
        if(score > bestScore){ bestScore = score; best = { rot, f, helKvint:v.hel }; }
      });
    });
  });
  return best;
}

function tegnAkkordvindu(){
  const vindu = $(S.vindu);
  if(!vindu) return;
  const klang = jKlang().filter(k=>k.band!==null);
  const navnEl = vindu.querySelector('.av-navn');
  const langEl = vindu.querySelector('.av-lang');
  const bassEl = vindu.querySelector('.av-bass');
  const tonerEl = vindu.querySelector('.av-toner');
  const status  = vindu.querySelector('.av-status');
  status.hidden = true;

  if(!klang.length){
    navnEl.className = 'av-navn tom'; navnEl.textContent = '—';
    langEl.textContent = 'Ingenting klinger ennå.';
    bassEl.textContent = 'Sett en finger på halsen, eller merk en løs streng med O i «løs»-kolonnen.';
    tonerEl.innerHTML = '';
    return;
  }

  const lavest = klang.reduce((a,b)=> a.midi < b.midi ? a : b);
  const pcSet = new Set(klang.map(k=>k.pc));
  const rekkefolge = [];
  klang.slice().sort((a,b)=>a.midi-b.midi).forEach(k=>{ if(!rekkefolge.includes(k.pc)) rekkefolge.push(k.pc); });
  const funn = kjennAkkord(pcSet, lavest.pc);
  const malToner = (!S.fri && jValgt.length) ? jToner(jValgt[jIdx]) : [];

  tonerEl.innerHTML = rekkefolge.map(pc=>
    `<span class="av-tone${malToner.some(t=>t.pc===pc)?' inn':''}">${toneNavn(pc)}</span>`).join('');

  if(!funn){
    navnEl.className = 'av-navn ukjent';
    navnEl.textContent = rekkefolge.map(toneNavn).join(' · ');
    langEl.textContent = klang.length === 1
      ? 'Bare én streng klinger — det er en tone, ikke en akkord.'
      : 'Ingen kjent akkord ennå. Dette er tonene som klinger.';
    bassEl.textContent = `Dypest: ${toneNavn(lavest.pc)} på streng ${lavest.nr}.`;
    return;
  }

  const rotNavn = toneNavn(funn.rot);
  const omvending = funn.rot !== lavest.pc;
  navnEl.className = 'av-navn';
  navnEl.textContent = rotNavn + funn.f.s + (omvending ? '/' + toneNavn(lavest.pc) : '');
  langEl.textContent =
    (funn.f.s === ''  ? `${rotNavn}-dur`
   : funn.f.s === 'm' ? `${rotNavn}-moll`
   : `${rotNavn} ${funn.f.no}`)
    + (funn.helKvint ? '' : ' · uten kvint');
  bassEl.textContent = omvending
    ? `Omvending — ${toneNavn(lavest.pc)} ligger i bassen, ikke grunntonen.`
    : `Grunnstilling — grunntonen ${rotNavn} ligger nederst.`;

  if(malToner.length){
    const mal = new Set(malToner.map(t=>t.pc));
    const likt = mal.size === pcSet.size && [...mal].every(p=>pcSet.has(p));
    if(likt){
      status.hidden = false;
      status.textContent = omvending ? '✓ riktige toner — omvending' : '✓ stemmer med oppgaven';
    }
  }
}
function tegnOppdrag(){
  if(!jValgt.length) return;
  const k = jValgt[jIdx];
  const pcs = new Set(jKlang().filter(x=>x.band!==null).map(x=>x.pc));
  $('oppNavn').textContent = jFullt(k);
  $('oppToner').innerHTML = jToner(k).map(t=>
    `<span class="rolle${pcs.has(t.pc)?' har':''}">${t.navn}<em>${t.rolle}</em>${pcs.has(t.pc)?'<span class="hake">✓</span>':''}</span>`
  ).join('');
  const n = (jFunnet[k]||[]).length;
  $('oppTeller').innerHTML = `${n} av ${JMAAL} varianter<br>${jValgt.reduce((a,x)=>a+(jFunnet[x]||[]).length,0)} til sammen`;
}

/* ---------- vurdering ---------- */
function jLagre(){
  const k = jValgt[jIdx];
  if(jTomt()){ jMelding('hint','Brettet er tomt.',['Sett fingre på halsen, og merk løse strenger med O i «løs»-kolonnen.']); return; }

  const rekke = jKlang().filter(x=>x.band!==null);
  const toner = jToner(k);
  const pcs = new Set(rekke.map(x=>x.pc));
  const fremmede = [...pcs].filter(pc=> !toner.some(t=>t.pc===pc)).map(toneNavn);
  const mangler = toner.filter(t=> !pcs.has(t.pc));

  const dotListe = Object.entries(S.dots).map(([nr,b])=>({nr:+nr,b:+b}));
  const underBarre = S.barre && dotListe.some(d=> d.nr<=S.barre.fra && d.nr>=S.barre.til && d.b < S.barre.band);
  const egneFingre = dotListe.filter(d=> !(S.barre && d.nr<=S.barre.fra && d.nr>=S.barre.til && d.b===S.barre.band));
  const fingre = egneFingre.length + (S.barre?1:0);
  const grepne = rekke.filter(x=>x.band>0).map(x=>x.band);
  const spenn = grepne.length ? Math.max(...grepne)-Math.min(...grepne)+1 : 0;

  const p = [];
  if(rekke.length < 3) p.push(`Bare ${rekke.length} ${rekke.length===1?'streng':'strenger'} klinger. En akkord trenger minst tre toner.`);
  if(fremmede.length)  p.push(`${fremmede.join(' og ')} hører ikke hjemme i ${jFullt(k)}. Se i «klinger»-kolonnen til høyre.`);
  mangler.forEach(t=>  p.push(`${t.navn} mangler — akkorden trenger ${t.rolle}.`));
  if(underBarre)       p.push('Du har en finger bak barréen. Alt som skal klinge må ligge på barrébåndet eller lenger opp.');
  if(spenn > 4)        p.push(`Grepet spenner over ${spenn} bånd. Én hånd rekker fire.`);
  if(fingre > 4)       p.push(`Grepet krever ${fingre} fingre. Bruk barré hvis flere toner ligger på samme bånd.`);

  if(p.length){ jMelding('no', 'Dette holder ikke ennå.', p); return; }

  const sig = jSignatur();
  jFunnet[k] = jFunnet[k] || [];
  if(jFunnet[k].some(x=>x.sig===sig)){
    jMelding('hint','Denne har du alt.',['Flytt grepet til et annet sted på halsen, eller bytt hvilke strenger som klinger.']);
    return;
  }
  const bass = rekke.reduce((a,b)=> a.midi < b.midi ? a : b);
  const bassRolle = toner.find(t=>t.pc===bass.pc);
  jFunnet[k].push({ sig, bass:toneNavn(bass.pc) });

  const antall = jFunnet[k].length;
  const omvending = bassRolle.rolle==='grunntone'
    ? 'Grunntonen ligger i bassen — akkorden står i grunnstilling.'
    : `Bassen er ${toneNavn(bass.pc)}, altså ${bassRolle.rolle}. Da er akkorden en omvending, skrevet ${k}/${toneNavn(bass.pc)}.`;
  jMelding('ok', `Godkjent — variant ${antall} av ${jFullt(k)}.`,
    [omvending, antall>=JMAAL ? 'Du har nådd målet for denne akkorden. Prøv en til, eller gå videre.' : 'Finn den samme akkorden et annet sted på halsen.']);
  strum(rekke.map(x=>x.freq));
  S.dots = {}; S.barre = null; S.merker = {};
  tegnJakt(); byggJaktChips(); tegnFunnet();
}

function jMelding(type, tittel, punkter){
  const el = $('jaktFeedback');
  el.className = 'feedback ' + (type==='ok'?'ok':type==='no'?'no':'hint');
  el.innerHTML = `<strong>${tittel}</strong>` +
    (punkter && punkter.length ? `<ul>${punkter.map(x=>`<li>${x}</li>`).join('')}</ul>` : '');
}

/* ---------- små akkordbilder over det som er funnet ---------- */
function miniSvg(sig){
  const b = sig.split('-');
  const bands = b.filter(v=>v!=='x' && +v>0).map(Number);
  const start = bands.length && Math.min(...bands) > 1 ? Math.min(...bands) : 1;
  const MW=13, MH=17, MX=20, MY=24, VIS=4;
  const W = MX+5*MW+12, H = MY+VIS*MH+8;
  let s='';
  for(let i=0;i<6;i++) s+=`<line class="mline" x1="${MX+i*MW}" y1="${MY}" x2="${MX+i*MW}" y2="${MY+VIS*MH}"></line>`;
  for(let f=1;f<=VIS;f++) s+=`<line class="mline" x1="${MX}" y1="${MY+f*MH}" x2="${MX+5*MW}" y2="${MY+f*MH}"></line>`;
  if(start===1) s+=`<line class="mnut" x1="${MX}" y1="${MY}" x2="${MX+5*MW}" y2="${MY}"></line>`;
  else { s+=`<line class="mline" x1="${MX}" y1="${MY}" x2="${MX+5*MW}" y2="${MY}"></line>`;
         s+=`<text x="${MX-5}" y="${MY+13}" text-anchor="end">${start}</text>`; }
  // gjenkjenn barré: flere strenger på samme, laveste bånd
  let barIdx = [];
  if(bands.length){
    const lav = Math.min(...bands);
    b.forEach((v,i)=>{ if(v!=='x' && +v===lav) barIdx.push(i); });
    if(barIdx.length < 2) barIdx = [];
  }
  if(barIdx.length){
    const a = Math.min(...barIdx), z = Math.max(...barIdx);
    const rel = Math.min(...bands) - start + 1;
    s += `<rect class="mbar" x="${MX+a*MW-5}" y="${MY+(rel-1)*MH+3.5}" width="${(z-a)*MW+10}" height="${MH-7}" rx="5"></rect>`;
  }
  b.forEach((v,i)=>{
    const x = MX+i*MW;
    if(v==='x'){ s+=`<text x="${x}" y="${MY-5}" text-anchor="middle">✕</text>`; return; }
    const n = +v;
    if(n===0){ s+=`<text x="${x}" y="${MY-5}" text-anchor="middle">O</text>`; return; }
    if(barIdx.includes(i)) return;
    const rel = n-start+1;
    if(rel>=1 && rel<=VIS) s+=`<circle class="mdot" cx="${x}" cy="${MY+(rel-0.5)*MH}" r="5"></circle>`;
  });
  return `<svg class="mini" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${s}</svg>`;
}

function tegnFunnet(){
  const k = jValgt[jIdx];
  const liste = jFunnet[k] || [];
  const el = $('funnet');
  el.hidden = liste.length===0;
  if(!liste.length) return;
  el.innerHTML = `<h3>Varianter du har funnet av ${jFullt(k)}</h3>
    <div class="funnetliste">` + liste.map((v,i)=>`
      <div class="funnetkort">${miniSvg(v.sig)}
        <span class="fk-t">bass ${v.bass}</span>
        <button data-i="${i}" aria-label="Fjern denne varianten">fjern</button>
      </div>`).join('') + `</div>`;
  el.querySelectorAll('button').forEach(b=> b.onclick = ()=>{
    jFunnet[k].splice(+b.dataset.i,1); tegnFunnet(); byggJaktChips(); tegnOppdrag();
  });
}

/* ---------- utvalg ---------- */
function byggValgChips(){
  const lag = (liste, id) => {
    $(id).innerHTML = liste.map(k=>`
      <button class="tonechip" data-akk="${k}" aria-pressed="${jValgt.includes(k)}">${k}</button>`).join('');
    $(id).querySelectorAll('.tonechip').forEach(b=> b.onclick = ()=>{
      const k = b.dataset.akk;
      if(jValgt.includes(k)) jValgt = jValgt.filter(x=>x!==k); else jValgt.push(k);
      byggValgChips();
    });
  };
  lag(TONENAVN, 'durChips');
  lag(TONENAVN.map(n=>n+'m'), 'mollChips');
  $('jaktValgtTeller').textContent = `${jValgt.length} valgt`;
  $('jaktStart').disabled = jValgt.length===0;
}

function byggJaktChips(){
  $('jaktChips').innerHTML = jValgt.map((k,i)=>{
    const n = (jFunnet[k]||[]).length;
    return `<button class="chip" data-i="${i}" aria-current="${i===jIdx}" data-done="${n>=JMAAL}">
      <span class="mark" aria-hidden="true">${n>=JMAAL?'✓':n||''}</span>${jFullt(k)}</button>`;
  }).join('');
  $('jaktChips').querySelectorAll('.chip').forEach(b=> b.onclick = ()=>{
    jIdx = +b.dataset.i; nyJakt();
  });
}

function nyJakt(){
  S.dots = {}; S.barre = null; S.merker = {}; S.cur = {r:0,f:1};
  const k = jValgt[jIdx];
  jMelding('hint', `Finn ${jFullt(k)} på halsen`, [
    `Alle strengene som klinger må gi ${jToner(k).map(t=>t.navn).join(', ')} — og alle tre må være med.`,
    'Trykk «Legg til varianten» når du tror grepet stemmer.'
  ]);
  byggJaktChips(); tegnJakt(); tegnFunnet();
}

$('jaktStart').onclick = ()=>{
  if(!jValgt.length) return;
  jIdx = 0; jFunnet = {};
  $('jaktValg').hidden = true; $('jaktSpill').hidden = false;
  nyJakt();
};
$('jaktTilbake').onclick = ()=>{ $('jaktSpill').hidden = true; $('jaktValg').hidden = false; byggValgChips(); };
$('jaktLagre').onclick = jLagre;
$('jaktTom').onclick = ()=>{ S.dots={}; S.barre=null; S.merker={}; tegnJakt();
  jMelding('hint','Brettet er tømt.',['Prøv et nytt sted på halsen.']); };
$('jaktNeste').onclick = ()=>{ jIdx = (jIdx+1) % jValgt.length; nyJakt(); };
$('jaktLyd').onclick = ()=>{
  const r = jKlang().filter(x=>x.band!==null);
  if(!r.length){ jMelding('hint','Ingenting klinger ennå.',['Sett fingre på halsen først.']); return; }
  strum(r.map(x=>x.freq));
};
$('jaktToner').onclick = ()=>{
  S.visToner = !S.visToner;
  const b = $('jaktToner');
  b.setAttribute('aria-pressed', String(S.visToner));
  b.textContent = S.visToner ? 'Skjul tonenavn' : 'Vis tonenavn';
  tegnJakt();
};
function koblVerktoy(beholder){
  const knapper = beholder.querySelectorAll('[data-jtool]');
  knapper.forEach(b=> b.onclick = ()=>{
    S.verktoy = b.dataset.jtool;
    knapper.forEach(x=> x.setAttribute('aria-pressed', String(x.dataset.jtool===S.verktoy)));
  });
}
document.querySelectorAll('[data-preset]').forEach(b=> b.onclick = ()=>{
  jValgt = [...PRESETT[b.dataset.preset]]; byggValgChips();
});
function koblTastatur(svgId){
 $(svgId).addEventListener('keydown', e=>{
  const k = e.key;
  if(k==='ArrowLeft'){ jSettCursor(S.cur.r, S.cur.f-1, true); e.preventDefault(); }
  else if(k==='ArrowRight'){ jSettCursor(S.cur.r, S.cur.f+1, true); e.preventDefault(); }
  else if(k==='ArrowUp'){ jSettCursor(S.cur.r-1, S.cur.f, true); e.preventDefault(); }
  else if(k==='ArrowDown'){ jSettCursor(S.cur.r+1, S.cur.f, true); e.preventDefault(); }
  else if(k===' '||k==='Enter'){ jTrykk(S.cur.r, S.cur.f); e.preventDefault(); }
 });
}

/* =========================================================================
   AKKORDREKKA — toneart, akkordvalg og komposisjonsøving
   ========================================================================= */

const BOKSTAVER  = ['C','D','E','F','G','A','B'];
const TRINN_PC = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
const DUR_TONEARTER  = ['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const MOLL_TONEARTER = ['A','B♭','B','C','C♯','D','D♯','E','F','F♯','G','G♯'];

const DUR_TRINN  = [0,2,4,5,7,9,11],  MOLL_TRINN = [0,2,3,5,7,8,10];
const DUR_KVAL   = ['','m','m','','','m','dim'], MOLL_KVAL = ['m','dim','','m','m','',''];
const DUR_ROMER  = ['I','ii','iii','IV','V','vi','vii°'];
const MOLL_ROMER = ['i','ii°','III','iv','v','VI','VII'];
const DUR_ROLLE = [
  'Tonika · hjem og hvile', 'Subdominantparallell · mykt på vei bort',
  'Dominantparallell · drømmende mellomfarge', 'Subdominant · bevegelse bort fra hjem',
  'Dominant · spenning som vil hjem', 'Tonikaparallell · samme familie, mollfarge',
  'Forminsket · ustabil, sjelden alene'
];
const MOLL_ROLLE = [
  'Tonika · hjem i moll', 'Forminsket · ustabil', 'Durparallell · lyspunktet i mollen',
  'Subdominant · bevegelse bort fra hjem', 'Molldominant · mykere spenning',
  'Subdominantparallell · varm dur i mollen', 'Undertonika · rock- og folkefargen'
];

/* Hver rekke har: t = trinn, v = karakter, s = hvilket strukturelement den definerer
   og hva den gjør der, l = to lytteeksempler (lenkene går til søk i Spotify).
   m = merknad når rekka ikke har noen dokumentert kjernelåt. */
const PROG_DUR = [
  { t:[1,4,5,1], v:'Glad allsang — folk og leirbål',
    s:'Hele sangen, eller vers og refreng om hverandre. Spenningen bygges på 4 og 5 og løses helt på 1 — den lukkede kadensen. Lytt etter at det alltid lander.',
    l:[{a:'Ritchie Valens', n:'La Bamba', hvor:'hele sangen',
        h:'Loopen stopper aldri, så sangen har ingen ankomst. Driven ligger i rytmen, ikke i harmonien.'},
       {a:'One Direction', n:'What Makes You Beautiful', hvor:'intro, vers og refreng',
        h:'Samme tre akkorder overalt. Refrenget blir større av arrangement og melodi, ikke av nye akkorder.'}]},

  { t:[1,6,4,5], v:'Romantisk, myk pop',
    s:'Verset, ofte hele sangen. Rekka ender på 5, som peker rett tilbake til 1 — derfor går den rundt og rundt uten å ta slutt.',
    l:[{a:'Ben E. King', n:'Stand by Me', hvor:'hele sangen',
        h:'Sekstrinnet mykner tonikaen uten å forlate hjemme. Det vugger i stedet for å reise.'},
       {a:'Taylor Swift', n:'Blank Space', hvor:'bare versene',
        h:'Verset sirkler nesten tvangsmessig. Refrenget bryter mønsteret — derfor løfter det.'}]},

  { t:[1,5,6,4], v:'Popanthemet — det står tusenvis av låter på denne',
    s:'Refrenget, eller hele hook-loopen. Starter trygt, dumper ned på 6 og lander aldri ordentlig. Lytt etter at den ikke hviler.',
    l:[{a:'Journey', n:'Don’t Stop Believin’', hvor:'intro, vers og refreng',
        h:'Pianointroen er allerede refrengets akkorder. Låten holder igjen refrengmelodien i over tre minutter.'},
       {a:'a-ha', n:'Take On Me', hvor:'refrenget',
        h:'Verset kadenserer hele tida; refrenget bytter til loopen som ikke lander, og falsetten svever.'}]},

  { t:[2,5,1], v:'Myk jazzvending. Spilles ofte med septim: Dm7 – G7 – C',
    s:'Ikke en loop, men en frase-slutt. Den sterkeste målrettede kadensen vi har. I pop ligger den gjerne i en pre-refreng eller sist i verset.',
    l:[{a:'Frank Sinatra', n:'Fly Me to the Moon', hvor:'hele sangen, kadens i hver frase',
        h:'Kvintfallene drar hele veien. 2–5–1 er stedet der draget betales ut.'},
       {a:'a-ha', n:'Take On Me', hvor:'vers og pre-refreng',
        h:'Hver verselinje løses ordentlig på 1. Det gjør verset målrettet — og bruddet i refrenget tydelig.'}]},

  { t:[1,6,2,5], v:'Gammeldags ballade, jazzpop',
    s:'A-delen eller verset i standardlåter. En vending som går hjem via kvintfall: 6 → 2 → 5 → 1.',
    l:[{a:'Wham!', n:'Last Christmas', hvor:'hele sangen',
        h:'Akkordene endrer seg aldri. All kontrast ligger i melodien — samme akkorder i alle deler.'},
       {a:'Hoagy Carmichael', n:'Heart and Soul', hvor:'verset',
        h:'Toern i stedet for firern gjør hjemkomsten trukket i stedet for skjøvet. Mykere, jazzete.'}]},

  { t:[1,3,4,5], v:'Lys og oppløftende',
    s:'Verset eller en oppbygging. Grunntonene klatrer oppover, så delen skyver framover i stedet for å sirkle.',
    m:'Få låter bruker akkurat denne rekka. Rotasjonen 3–4–5–6 er langt vanligere i repertoaret.',
    l:[{a:'Elton John', n:'Crocodile Rock', hvor:'verset',
        h:'Den trinnvise klatringen driver verset inn i refrenget. Ingenting slår seg til ro.'},
       {a:'Katy Perry', n:'California Gurls', hvor:'refreng — slektning: 3–4–5–6',
        h:'Samme klatring, men den starter et annet sted i rekka. Hør likheten.'}]},

  { t:[1,4,6,5], v:'Poprock, moderne klang',
    s:'Refreng eller pre-refreng. Går hjemmefra med én gang på 4, dumper til 6 og parkerer på 5 — delen lader opp i stedet for å lukke seg.',
    l:[{a:'Boston', n:'More Than a Feeling', hvor:'refrenget',
        h:'Etter et modalt vers slår refrenget over i klar dur, og sekstrinnet gir hooken vemodet.'},
       {a:'One Direction', n:'What Makes You Beautiful', hvor:'bare pre-refrenget',
        h:'Sekstrinnet er den eneste harmoniske hendelsen i låten — signalet om at refrenget kommer.'}]},

  { t:[1,3,6,4], v:'Drømmende og følsom',
    s:'Rolige introer og vers. Treern er en myk bro fra 1 ned til 6, så veien inn i mollparallellen aldri føles som et fall.',
    l:[{a:'Elvis Presley', n:'Can’t Help Falling in Love', hvor:'verset («Wise men say…»)',
        h:'Bassen går trinnvis nedover 1 → 3 → 6. Derfor synker sangen ned i teksten.'},
       {a:'Israel Kamakawiwoʻole', n:'Somewhere Over the Rainbow', hvor:'introen',
        h:'Ukulele-introen sier hele den følelsesmessige buen før første ord er sunget.'}]},

  { t:[1,4,2,5], v:'Soul og R&B',
    s:'En turnaround, ikke en loop — de siste taktene i en del, der 4 går ned til 2 og 5 sikter hjem igjen før gjentakelsen.',
    m:'Ingen kjent låt bruker denne rekka som bærende del. De to under er nære slektninger, ikke treff.',
    l:[{a:'Wham!', n:'Last Christmas', hvor:'hele sangen — slektning: 1–6–2–5',
        h:'Samme vei hjem via kvintfall, men den går innom 6 i stedet for 4.'},
       {a:'Frank Sinatra', n:'Fly Me to the Moon', hvor:'hver frase — slektning: 2–5–1',
        h:'Slutten på rekka, brukt alene som kadens.'}]},

  { t:[6,4,1,5], v:'Rolig — fint til fingerspill',
    s:'Vers og refreng i følsom pop. Samme fire akkorder som 1–5–6–4, men hørt fra mollparallellen. Derfor låter den trist, og ankomsten på 1 midt i loopen blir lettelse, ikke hjemkomst.',
    l:[{a:'Toto', n:'Africa', hvor:'refrenget',
        h:'Refrenget starter på 6 der verset satt på 1. Løftet i «I bless the rains» er en rotasjon, ikke nye akkorder.'},
       {a:'Ed Sheeran', n:'Perfect', hvor:'refrenget',
        h:'Samme fire akkorder som pre-refrenget, bare rotert til å starte på 6. Refrenget blir større og tristere samtidig.'}]},

  { t:[1,'b7',4], v:'Rå og bluesa sørstatsrock',
    s:'Riffdrevet loop, ofte hele låten eller en outro. Uten ledetone kadenserer den aldri — den gir driv og evig flyt i stedet for hvile.',
    l:[{a:'Lynyrd Skynyrd', n:'Sweet Home Alabama', hvor:'hele sangen',
        h:'Loopen er sangen. Gitarhooken og harmonien er samme ting, så det finnes ingen akkordkontrast mellom vers og refreng.'},
       {a:'The Beatles', n:'Hey Jude', hvor:'outroen («na-na-na»)',
        h:'Bytter versets kadenser mot en loop som ikke lander, så outroen kan gjenta seg i det uendelige.'}]},

  { t:[1,5,6,3,4], v:'Energisk, anthem-følelse',
    s:'En lang vers-motor bygd på en nedadgående basslinje — Pachelbels kanon. Den driver framover gjennom en hel del i stedet for å loope kort.',
    l:[{a:'Maroon 5', n:'Memories', hvor:'intro, vers og pre-refreng',
        h:'En erkjent gjenbruk av Pachelbels kanon. Bassfallet bærer hele låten.'},
       {a:'Green Day', n:'Basket Case', hvor:'bare verset',
        h:'Kanonfallet bygger spenning gjennom verset; refrenget kutter til en blank 4–5–1.'}]},

  { t:[1,5,4,1], v:'Rock’n’roll, vintage',
    s:'En lukket firetakters versloop. Den drar hjemmefra og er tilbake innenfor frasen, så delen høres ferdig ut hver eneste gang.',
    l:[{a:'Creedence Clearwater Revival', n:'Bad Moon Rising', hvor:'verset',
        h:'Lærebokverset som lukker seg selv. Refrenget stokker om på de samme tre akkordene.'},
       {a:'Eagles', n:'Take It Easy', hvor:'verset',
        h:'Holder verset harmonisk rolig, så fortellingen i teksten bærer det.'}]},

  { t:[6,1,6,5], v:'Trist og ettertenksom',
    s:'En pendling rundt mollparallellen med et dominantskyv — formen som ellers ligger under et pre-refreng.',
    m:'Ingen katalogisert låt bruker akkurat denne rekka. De to under er slektninger, ikke treff.',
    l:[{a:'4 Non Blondes', n:'What’s Up?', hvor:'hele sangen — slektning: 6–4–1–5',
        h:'Samme utgangspunkt på mollparallellen, men den går videre til 4 i stedet for 1.'},
       {a:'Heart', n:'Alone', hvor:'refrenget — slektning: 6–4–1–5',
        h:'Den store, triste refrengloopen som starter borte fra hjemme.'}]},

  { t:[1,6,2,4], v:'Løftende ballade, håpefull',
    s:'50-tallsverset med kadensen dempet: 4 i stedet for 5 fjerner dominantdraget, så loopen snur mykere.',
    m:'Ingen kjent låt bruker denne rekka. Søk gir nesten alltid den langt vanligere 1–6–2–5.',
    l:[{a:'The Beatles', n:'This Boy', hvor:'verset — slektning: 1–6–2–5',
        h:'Samme første halvdel, men femtrinnet til slutt gir et hardere drag hjem.'},
       {a:'Wham!', n:'Last Christmas', hvor:'hele sangen — slektning: 1–6–2–5',
        h:'Hør forskjellen på å slutte på 5 og på 4 — 5 vil videre, 4 blir stående.'}]},

  { t:[6,2,5,1], v:'Klassisk jazz- og popretur',
    s:'Kvintsirkelen som motor. Grunntonen i hver nye akkord ligger en kvint under den forrige, så frasen dras mot en utvetydig landing på 1 — den harmoniske «hele setningen».',
    l:[{a:'Weezer', n:'Island in the Sun', hvor:'hele sangen',
        h:'Den fullstendige kadensen gjentas i det uendelige. Derfor er låten rolig og avklart — hver fjerde takt ankommer den.'},
       {a:'Frank Sinatra', n:'Fly Me to the Moon', hvor:'A-delen, takt 1–4',
        h:'Åpner låten med hele kvintsirkelkadensen, og bruker den igjen for å lukke A-delen.'}]},

  { t:[4,6,5,1], v:'Varm oppløsning, filmatisk',
    s:'Åpner et refreng borte fra hjemme, på subdominanten, og jobber seg tilbake. Sekstrinnet utsetter ankomsten, så den siste 1-en lander hardere.',
    m:'Ingen kilde dokumenterer akkurat denne rotasjonen. Slektningen 4–5–6–1 er derimot vanlig i pop etter 2010.',
    l:[{a:'Sam Smith, Normani', n:'Dancing with a Stranger', hvor:'hele loopen — slektning: 4–5–6–1',
        h:'Starter også på subdominanten, men utsetter hjemkomsten med 5 før 6.'},
       {a:'Green Day', n:'Basket Case', hvor:'refrenget — slektning: 4–5–1',
        h:'Den samme veien hjem uten omveien om 6. Sammenlign med versets kanonfall.'}]},

  { t:[6,2,3,4], v:'Følelsesmessig oppbygging, fortellende',
    s:'En trinnvis klatring 2 → 3 → 4 — formen som løfter inn i et refreng, ikke en som blir stående.',
    m:'Ikke katalogisert som egen rekke noe sted. De to under deler henholdsvis halen og åpningen.',
    l:[{a:'Eagles', n:'Take It Easy', hvor:'refrenget — slektning: 6–4–1–2–3',
        h:'Har den samme stigende 2–3-halen på slutten av refrenget.'},
       {a:'Weezer', n:'Island in the Sun', hvor:'hele sangen — slektning: 6–2–5–1',
        h:'Samme åpning fra 6 til 2, men den fortsetter i kvintsirkelen i stedet for å klatre.'}]},

  { t:[1,4,'b7',1], v:'Irsk folketone',
    s:'Mixolydisk riff- eller versloop som går «flatover» i kvarter (1 → 4 → ♭7) før den smetter hjem. Speilbildet av 1–♭7–4.',
    l:[{a:'The Kinks', n:'Lola', hvor:'verset',
        h:'Driver fortellingen. ♭7 holder verset modalt, så refrenget høres ut som et ekte løft.'},
       {a:'The Romantics', n:'What I Like About You', hvor:'refrenget og hovedriffet',
        h:'Selve hooken. ♭7 er «rope-akkorden» i refrenget.'}]},

  { t:[5,4,1], v:'Sluttlinje — lander trygt',
    s:'Avslutningskadensen i tolvtaktersbluesen, takt 9–11. Jobben dens er å fortelle at runden er ferdig og starter på nytt.',
    l:[{a:'Chuck Berry', n:'Johnny B. Goode', hvor:'takt 9–11 i hvert vers og hver solorunde',
        h:'Fallet fra 5 til 4 i stedet for rett hjem er det som gjør det rock’n’roll og ikke klassisk.'},
       {a:'The Beatles', n:'Can’t Buy Me Love', hvor:'verset, som er en tolvtakters blues',
        h:'En popsang bygd på et blues-vers. Her hører du bluesformen inne i en hitlåt.'}]}
];

const PROG_MOLL = [
  { t:[1,6,3,7], v:'Mørk popmoll med driv',
    s:'Hele låter. En lukket loop uten kadens som holder energien oppe og likevel høres trist ut — harmonien slutter å argumentere og blir en seng å synge på.',
    l:[{a:'The Cranberries', n:'Zombie', hvor:'hele sangen',
        h:'Én loop bærer hele låten. All dramatikk kommer fra dynamikk og stemme, ikke fra akkordene.'},
       {a:'Linkin Park', n:'Numb', hvor:'intro, vers og refreng',
        h:'Samme loop i alle deler. Opptrappingen ligger bare i arrangementet.'}]},

  { t:[1,4,5,1], v:'Klassisk moll, folkevise',
    s:'En lukket periode — et vers eller riff som slutter ordentlig. Den eneste her med ekte subdominant–dominant–tonika, men myk, fordi femtrinnet er moll.',
    l:[{a:'Alexander Rybak', n:'Fairytale', hvor:'introtemaet og verset',
        h:'Mollfemtrinnet gir folketonelyden. Frasen lukker seg helt i stedet for å loope åpent.'},
       {a:'Zombie Nation', n:'Kernkraft 400', hvor:'hovedriffet',
        h:'Ren i–iv–v som stadionhook — formen uten melodi i veien.'}]},

  { t:[1,7,6,7], v:'Rock i moll, hypnotisk',
    s:'Riff- og versmotoren. Trinnvis ned fra tonika og opp igjen, uten dominant i det hele tatt. Statisk og grublende, drevet av groove.',
    l:[{a:'Jimi Hendrix', n:'All Along the Watchtower', hvor:'hele sangen',
        h:'Den vuggende returen fjerner enhver kadens, så låten kan gå i det uendelige under fortellingen.'},
       {a:'Adele', n:'Rolling in the Deep', hvor:'refrenget',
        h:'Nedgangen gir hooken tyngde, og returakkorden skyver hver linje videre inn i den neste.'}]},

  { t:[1,6,7,1], v:'Episk, filmmusikk',
    s:'Et riff eller vers som stadig lander på tonika. Sjuende trinn fungerer som stedfortredende dominant, så det lukker uten å høres klassisk ut.',
    l:[{a:'3 Doors Down', n:'Kryptonite', hvor:'hovedriffet og refrenget',
        h:'Rockens klassiske bue: dra hjemmefra, bli skjøvet tilbake. Riffet er låtens identitet.'},
       {a:'Lady Gaga', n:'Poker Face', hvor:'intro og vers',
        h:'Samme bue som popvamp. Refrenget åpner den ut til i–VI–III–VII, så låten viser begge deler.'}]},

  { t:[1,4,7,3], v:'Mykt og jazzaktig',
    s:'En lang, målrettet del: grunntonen i hver nye akkord ligger en kvint under den forrige, så musikken reiser fra molltonika mot durparallellen. Framdrift, ikke loop.',
    l:[{a:'Gloria Gaynor', n:'I Will Survive', hvor:'refrenget',
        h:'Hele kvintsirkelen. De fallende kvintene gjør at låten går framover hele tida.'},
       {a:'Aqua', n:'Barbie Girl', hvor:'refrenget',
        h:'Samme sekvens, kuttet kort og snudd tilbake til tonika.'}]},

  { t:[6,7,1], v:'Oppbygging mot hvile i moll',
    s:'Løftet inn i refrenget. Stigende trinnvis bass inn i tonika — anthem-aktig, og helt uten dominant.',
    l:[{a:'Oasis', n:'Wonderwall', hvor:'pre-refreng og refreng («And after all…»)',
        h:'Nøyaktig der låten løfter. Stigningen 6 → 7 → 1 er hele det følelsesmessige hengslet.'},
       {a:'Muse', n:'Time Is Running Out', hvor:'pre-refreng og refreng',
        h:'Samme stigende innmarsj, brukt til å løse ut et spent vers som står på én akkord.'}]},

  { t:[1,3,7,6], v:'Vemodig, men i bevegelse',
    s:'Et fallende, resignert vers eller refreng. Går nedover fra tonika gjennom durparallellen og stopper på det ustabile sekstrinnet, som tvinger loopen rundt igjen.',
    l:[{a:'The Who', n:'Behind Blue Eyes', hvor:'verset',
        h:'Den jevne nedgangen matcher den fortrolige teksten.'},
       {a:'Linkin Park', n:'In the End', hvor:'refrenget',
        h:'Refrenget er versets nedgang med treern lagt på toppen, så fallet starter høyere og treffer hardere.'}]},

  { t:[1,5,1,7], v:'Enkel og drivende — to grunnfarger holder',
    s:'En statisk modal vamp. Ingen dominantdrag, tonika slås fast annenhver akkord — et underlag for en stemme, ikke en del med egen form.',
    m:'Ingen kjent hitlåt bruker akkurat denne rekka. De to under er nære slektninger.',
    l:[{a:'Bill Withers', n:'Ain’t No Sunshine', hvor:'hoveddelen — slektning: 1–5–7–1',
        h:'Nøyaktig de samme akkordene, bare i en annen rekkefølge.'},
       {a:'Europe', n:'The Final Countdown', hvor:'verset — slektning: 1–4–1–7',
        h:'Samme form, med fjerdetrinnet der du venter femte.'}]}
];

let kompRot = 'C', kompMoll = false;
let kompRekke = [];        // liste av trinn: 1–7 eller 'b7'
let kompTempo = 90;
let kompTimere = [];

function skalaen(rot, moll){
  const bok = rot[0], acc = rot.slice(1);
  const av = acc==='♯' ? 1 : acc==='♭' ? -1 : 0;
  const rotPc = (TRINN_PC[bok]+av+12)%12;
  const bi = BOKSTAVER.indexOf(bok);
  return (moll?MOLL_TRINN:DUR_TRINN).map((t,i)=>{
    const L = BOKSTAVER[(bi+i)%7];
    const maal = (rotPc+t)%12;
    let d = (maal - TRINN_PC[L] + 12)%12;
    if(d>6) d -= 12;
    return { navn: L + (d===1?'♯':d===-1?'♭':d===2?'♯♯':d===-2?'♭♭':''), pc:maal };
  });
}

function trinnAkkord(t){
  const sk = skalaen(kompRot, kompMoll);
  if(t==='b7'){
    const s7 = sk[6];
    let navn = s7.navn.endsWith('♯') ? s7.navn.slice(0,-1) : s7.navn+'♭';
    if(navn==='C♭') navn = 'B';
    if(navn==='F♭') navn = 'E';
    return { navn, pc:(s7.pc+11)%12, kval:'', romer:'♭VII', tall:'♭7',
             rolle:'Lånt fra mollskalaen · bluesfarge' };
  }
  const i = t-1;
  const kval = (kompMoll?MOLL_KVAL:DUR_KVAL)[i];
  return { navn: sk[i].navn + kval, pc: sk[i].pc, kval,
           romer:(kompMoll?MOLL_ROMER:DUR_ROMER)[i], tall:String(t),
           rolle:(kompMoll?MOLL_ROLLE:DUR_ROLLE)[i] };
}

function akkordFrekvenser(pc, kval){
  const iv = kval==='m' ? [0,3,7] : kval==='dim' ? [0,3,6] : [0,4,7];
  const base = 48 + pc;
  return [...iv.map(x=>base+x), base+12].map(m=> 440*Math.pow(2,(m-69)/12));
}

/* ---------- tegning ---------- */
function byggToneartChips(){
  const lag = (liste, id, moll) => {
    $(id).innerHTML = liste.map(r=>`
      <button class="tonechip" data-rot="${r}" data-moll="${moll}"
        aria-pressed="${kompRot===r && kompMoll===moll}">${r}${moll?'m':''}</button>`).join('');
    $(id).querySelectorAll('.tonechip').forEach(b=> b.onclick = ()=>{
      kompRot = b.dataset.rot; kompMoll = b.dataset.moll==='true';
      byggToneartChips(); tegnKomp();
    });
  };
  lag(DUR_TONEARTER,  'durToneart',  false);
  lag(MOLL_TONEARTER, 'mollToneart', true);
}

function tegnKomp(){
  $('kompKey').textContent = kompRot + (kompMoll ? '-moll' : '-dur');
  const trinnListe = [1,2,3,4,5,6,7].concat(kompMoll ? [] : ['b7']);
  $('grader').innerHTML = trinnListe.map(t=>{
    const a = trinnAkkord(t);
    return `<button class="grad${t==='b7'||t===7?' dim':''}" data-t="${t}">
      <span class="grad-nr">${a.romer}</span>
      <span class="grad-navn">${a.navn}</span>
      <span class="grad-rolle">${a.rolle}</span></button>`;
  }).join('');
  $('grader').querySelectorAll('.grad').forEach(b=> b.onclick = ()=>{
    if(kompRekke.length>=8){ kompMelding('hint','Rekka er full.',['Åtte akkorder holder lenge. Tøm rekka for å begynne på nytt.']); return; }
    const t = b.dataset.t==='b7' ? 'b7' : +b.dataset.t;
    kompRekke.push(t);
    const a = trinnAkkord(t);
    strum(akkordFrekvenser(a.pc, a.kval));
    tegnRekke();
  });

  $('regel').innerHTML = kompMoll
    ? `<span><b>1, 4, 5</b> = moll</span><span><b>3, 6, 7</b> = dur</span><span><b>2</b> = forminsket</span>
       <span>Dominanten (5) spilles ofte som <b>dur</b> for å dra sterkere hjem.</span>`
    : `<span><b>1, 4, 5</b> = dur</span><span><b>2, 3, 6</b> = moll</span><span><b>7</b> = forminsket</span>
       <span><b>♭7</b> er lånt utenfra og gir bluesfarge.</span>`;

  tegnRekke();
  tegnProgliste();
  merkOrd($('regel'));
}

function tegnRekke(){
  const el = $('rekke');
  if(!kompRekke.length){
    el.innerHTML = `<span class="tomhint">Trykk på akkordene over, eller velg en ferdig rekke lenger ned.</span>`;
  } else {
    el.innerHTML = kompRekke.map((t,i)=>{
      const a = trinnAkkord(t);
      return `<button class="slot" data-i="${i}" aria-label="Fjern ${a.navn}">
        <span class="s-nr">${a.romer}</span><span class="s-navn">${a.navn}</span></button>`;
    }).join('');
    el.querySelectorAll('.slot').forEach(b=> b.onclick = ()=>{
      kompRekke.splice(+b.dataset.i,1); tegnRekke();
    });
  }
  $('kompTeller').textContent = kompRekke.length ? `${kompRekke.length} akkorder` : '';
  analyserRekka();
}

function merkSlot(i){
  $('rekke').querySelectorAll('.slot').forEach((s,k)=> s.classList.toggle('aktiv', k===i));
}

/* ---------- analyse ---------- */
function analyserRekka(){
  const r = kompRekke;
  if(r.length < 2){
    kompMelding('hint','Trykk på akkordene for å bygge en rekke.',
      ['Fire akkorder er nok til de fleste sanger. Trykk på en akkord i rekka for å ta den bort igjen.']);
    return;
  }
  const p = [];
  const par = (a,b) => r.some((x,i)=> x===a && r[i+1]===b);
  const sist = r[r.length-1], forst = r[0];

  const bib = kompMoll ? PROG_MOLL : PROG_DUR;
  const treff = bib.find(pr => pr.t.length===r.length && pr.t.every((x,i)=>x===r[i]));
  if(treff) p.push(`Denne står i lista nedenfor — «${treff.v}».`);

  if(sist===1) p.push('Rekka slutter på tonika — den lander og hviler.');
  else if(sist===5) p.push('Rekka slutter på dominanten — den står åpen og vil videre. Fin som vers inn mot refreng.');
  else if(sist===4) p.push('Rekka slutter på subdominanten — svevende, uten full hvile.');
  else if(sist===6) p.push('Rekka slutter på parallellen — mollfarget og uavklart.');

  if(par(5,1)) p.push('V–I ligger i rekka: autentisk kadens, den sterkeste hvilen vi har.');
  if(par(4,1)) p.push('IV–I ligger i rekka: plagal kadens — den mykere «amen»-slutten.');
  if(par(2,5)) p.push('ii–V er den vanligste opptakten til tonika i jazz og pop.');
  if(forst===6) p.push('Du starter på parallellen — tonearten får mollfarge fra første takt.');
  if(r.every(x=>[1,4,5].includes(x)) && new Set(r).size>=2)
    p.push('Bare tonika, subdominant og dominant — de tre grunnakkordene. De bærer tusenvis av sanger.');
  if(r.includes('b7')) p.push('♭VII finnes ikke i tonearten. Den er lånt fra mollskalaen og gir bluesfarge.');
  if(r.includes(7) && !kompMoll) p.push('Den forminskede akkorden er ustabil. Den brukes som gjennomgang, ikke som hvile.');
  if(new Set(r).size===2) p.push('To akkorder som veksler er nok til en hel låt — mange hits gjør ikke mer.');

  const navn = r.map(t=>trinnAkkord(t).navn).join(' – ');
  const tall = r.map(t=>trinnAkkord(t).tall).join(' – ');
  kompMelding(p.length?'ok':'hint', `${navn}`, [`Trinn: ${tall}`, ...p]);
}

function kompMelding(type, tittel, punkter){
  const el = $('kompFeedback');
  el.className = 'feedback ' + (type==='ok'?'ok':type==='no'?'no':'hint');
  el.innerHTML = `<strong>${tittel}</strong>` +
    (punkter && punkter.length ? `<ul>${punkter.map(x=>`<li>${x}</li>`).join('')}</ul>` : '');
}

/* ---------- biblioteket ---------- */
const spotifySok = (a,n) =>
  'https://open.spotify.com/search/' + encodeURIComponent(`${a} ${n}`);

function tegnProgliste(){
  const liste = kompMoll ? PROG_MOLL : PROG_DUR;
  $('progliste').innerHTML = liste.map((pr,i)=>{
    const akk = pr.t.map(t=>trinnAkkord(t).navn).join(' – ');
    const tall = pr.t.map(t=> t==='b7'?'♭7':t).join(' – ');
    return `<div class="progkort">
      <button class="pk-hode" data-i="${i}">
        <span class="pk-tall">${tall}</span>
        <span class="pk-akk">${akk}</span>
        <span class="pk-vibe">${pr.v}</span>
      </button>
      <p class="pk-struktur">${pr.s}</p>
      ${pr.m ? `<p class="pk-merknad">${pr.m}</p>` : ''}
      <div class="pk-lytt">
        <span class="eyebrow">Lytt etter</span>
        ${pr.l.map(x=>`
          <div class="lyttkort">
            <a class="lyttlenke" href="${spotifySok(x.a, x.n)}" target="_blank" rel="noopener noreferrer">
              <span class="ll-topp"><span class="ll-navn">${x.n}</span><span class="ll-a">${x.a}</span><span class="ll-ut">↗</span></span>
              <span class="ll-hvor">${x.hvor}</span>
            </a>
            <p class="ll-hva">${x.h}</p>
          </div>`).join('')}
      </div>
    </div>`;
  }).join('');
  $('progliste').querySelectorAll('.pk-hode').forEach(b=> b.onclick = ()=>{
    kompRekke = [...liste[+b.dataset.i].t];
    tegnRekke(); spillKomp();
    $('rekke').scrollIntoView({behavior:'smooth', block:'center'});
  });
  $('progliste').querySelectorAll('.progkort').forEach(merkOrd);
}

/* =========================================================================
   ANSLAGSRYTME — taktart, metronom og anslagsmønster i én takt
   ========================================================================= */

const TAKTARTER = {
  '4/4': { ruter:8, puls:[0,2,4,6], tell:['1','&','2','&','3','&','4','&'],
           om:'Fire grunnslag. Den vanligste taktarten i pop, rock og viser.' },
  '3/4': { ruter:6, puls:[0,2,4], tell:['1','&','2','&','3','&'],
           om:'Tre grunnslag. Vals, folkeviser og mye norsk tradisjonsmusikk.' },
  '6/8': { ruter:6, puls:[0,3], tell:['1','2','3','4','5','6'],
           om:'To store slag med tre underdelinger hver. Vuggende, «rundere» enn 4/4.' }
};

const RYTMER = {
  '4/4': [
    { navn:'Alle grunnslag', m:'D-D-D-D-',
      om:'Ett nedslag på hvert grunnslag. Startpunktet for alle: her handler alt om å rekke akkordskiftet. Allsang, salmer og leirbål.' },
    { navn:'Bare 1 og 3', m:'D---D---',
      om:'To nedslag i takta. Gir plass til sangen, og brukes i sakte ballader og når flere spiller sammen.' },
    { navn:'Alle åttendedeler', m:'DUDUDUDU',
      om:'Ned og opp hele veien, uten pauser. Punk, rock og alt som skal ha framdrift.' },
    { navn:'Ned-ned-opp-opp-ned-opp', m:'D-DU-UDU',
      om:'Den mest utbredte anslagsrytmen i vestlig populærmusikk. Pop, country og viser. Hånda går jevnt hele takta, men treffer strengene bare seks av åtte ganger.' },
    { navn:'Ned, ned-opp, ned, ned-opp', m:'D-DUD-DU',
      om:'Tyngre enn den forrige fordi slag 3 også er et nedslag. Britpop og folkrock.' },
    { navn:'Etterslag', m:'-U-U-U-U',
      om:'Bare oppslag på «og». Reggae og ska legger akkorden mellom grunnslagene, så bass og trommer får slagene alene.' },
    { navn:'Ballade som løfter', m:'D---D-DU',
      om:'Rolig start, så en opptakt inn i neste takt. Vanlig i ballader og i takta før et refreng.' }
  ],
  '3/4': [
    { navn:'Alle grunnslag', m:'D-D-D-',
      om:'Ett nedslag per grunnslag. Vals og folkeviser.' },
    { navn:'Ett slag per takt', m:'D-----',
      om:'Bare slag 1. Sakte vals og salmer i tredelt takt, med mye rom mellom akkordene.' },
    { navn:'Vuggende vals', m:'D-DUDU',
      om:'Tungt nedslag på eneren, lettere ned-opp på to og tre. Gir valsen sving.' },
    { navn:'Alle åttendedeler', m:'DUDUDU',
      om:'Livlig og drivende. Folkedans og raske viser i tredelt takt.' }
  ],
  '6/8': [
    { navn:'Grunnpuls', m:'D--D--',
      om:'To slag i takta — 1 og 4. Slik telles 6/8 egentlig. Barnesanger og vuggeviser.' },
    { navn:'Vugging', m:'D-UD-U',
      om:'Nedslag på hovedslagene, oppslag på den siste underdelingen. Den typiske 6/8-følelsen i ballader.' },
    { navn:'Drivende 6/8', m:'DDUDDU',
      om:'Alle seks underdelingene. Keltisk og irsk musikk, og rock i 6/8.' }
  ]
};

let taktart = '4/4';
let ruter = RYTMER['4/4'][0].m.split('');   // '-' | 'D' | 'U'
let rytmeNavn = 'Alle grunnslag';
let metronomPaa = true;

const pilTegn = r => r==='D' ? '↓' : r==='U' ? '↑' : '·';

function byggTaktChips(){
  $('taktChips').innerHTML = Object.keys(TAKTARTER).map(t=>
    `<button class="chip" data-takt="${t}" aria-current="${t===taktart}">${t}</button>`).join('');
  $('taktChips').querySelectorAll('.chip').forEach(b=> b.onclick = ()=>{
    taktart = b.dataset.takt;
    velgRytme(RYTMER[taktart][0]);
    byggTaktChips();
  });
}

function tegnRuter(){
  const T = TAKTARTER[taktart];
  $('slotgrid').innerHTML = ruter.map((r,i)=>{
    const puls = T.puls.includes(i);
    const kl = r==='D' ? ' ned' : r==='U' ? ' opp' : '';
    return `<button class="slot2${puls?' puls':''}${kl}" data-i="${i}"
              aria-label="Rute ${T.tell[i]}: ${r==='D'?'nedslag':r==='U'?'oppslag':'pause'}">
              <span class="tell">${T.tell[i]}</span>
              <span class="pil">${pilTegn(r)}</span></button>`;
  }).join('');
  $('slotgrid').querySelectorAll('.slot2').forEach(b=> b.onclick = ()=>{
    const i = +b.dataset.i;
    ruter[i] = ruter[i]==='-' ? 'D' : ruter[i]==='D' ? 'U' : '-';
    rytmeNavn = gjenkjennRytme();
    tegnRuter(); tegnRytmeliste();
  });
  $('rytmeNavn').textContent = rytmeNavn;
}

function gjenkjennRytme(){
  const m = ruter.join('');
  const treff = RYTMER[taktart].find(r=>r.m===m);
  return treff ? treff.navn : 'Egen rytme';
}

function velgRytme(r){
  ruter = r.m.split('');
  rytmeNavn = r.navn;
  tegnRuter(); tegnRytmeliste();
}

function tegnRytmeliste(){
  $('rytmeliste').innerHTML = RYTMER[taktart].map((r,i)=>`
    <button class="rytmekort" data-i="${i}" aria-current="${r.m===ruter.join('')}">
      <span class="rk-navn">${r.navn}</span>
      <span class="rk-pil">${r.m.split('').map(pilTegn).join(' ')}</span>
      <span class="rk-om">${r.om}</span>
    </button>`).join('');
  $('rytmeliste').querySelectorAll('.rytmekort').forEach(b=> b.onclick = ()=>{
    velgRytme(RYTMER[taktart][+b.dataset.i]);
    horRytmen();
  });
}

/* ---------- lyd ---------- */
function anslag(freqs, when, opp){
  const s = freqs.slice().sort((a,b)=>a-b);
  const rekke = opp ? s.slice(-3).reverse() : s;
  const vol = opp ? 0.16 : 0.24;
  rekke.forEach((f,k)=> pluck(f, when + k*0.022, vol));
}
/* Metronomen skal høres gjennom anslagene: to firkantbølger, kort og skarpt,
   og et par millisekund før anslaget så de ikke maskerer hverandre. */
function klikk(when, sterk){
  const c = ctx();
  const t = Math.max(c.currentTime, when - 0.008);
  const o1 = c.createOscillator(), o2 = c.createOscillator();
  const g = c.createGain(), g2 = c.createGain();
  o1.type = 'square'; o1.frequency.value = sterk ? 2000 : 1330;
  o2.type = 'square'; o2.frequency.value = sterk ? 3000 : 2000;
  g2.gain.value = 0.4;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(sterk ? 0.40 : 0.23, t+0.0015);
  g.gain.exponentialRampToValueAtTime(0.0001, t+0.055);
  o1.connect(g); o2.connect(g2).connect(g); g.connect(c.destination);
  o1.start(t); o1.stop(t+0.08);
  o2.start(t); o2.stop(t+0.08);
  KILDER.push(o1, o2);
}
function merkRute(i){
  $('slotgrid').querySelectorAll('.slot2').forEach((s,k)=> s.classList.toggle('spiller', k===i));
}

/* Spiller én takt av gangen: én akkord per takt, med valgt anslagsrytme. */
function spillTakter(akkorder){
  stoppKomp();
  if(!akkorder.length) return;
  const c = ctx();
  const T = TAKTARTER[taktart];
  const ruteTid = (60/kompTempo)/2;          // én åttendedel
  const taktTid = T.ruter * ruteTid;
  const start = c.currentTime + 0.15;

  akkorder.forEach((a,i)=>{
    const t0 = start + i*taktTid;
    const freqs = akkordFrekvenser(a.pc, a.kval);
    kompTimere.push(setTimeout(()=> merkSlot(i), (t0 - c.currentTime)*1000));
    ruter.forEach((r,s)=>{
      const t = t0 + s*ruteTid;
      if(r !== '-') anslag(freqs, t, r==='U');
      if(metronomPaa && T.puls.includes(s)) klikk(t, s===0);
      kompTimere.push(setTimeout(()=> merkRute(s), (t - c.currentTime)*1000));
    });
  });
  const slutt = (start + akkorder.length*taktTid - c.currentTime)*1000;
  kompTimere.push(setTimeout(()=>{ merkSlot(-1); merkRute(-1); }, slutt));
}

function spillKomp(){
  if(!kompRekke.length) return;
  spillTakter(kompRekke.map(trinnAkkord));
}
function horRytmen(){
  const t = kompRekke.length ? kompRekke[0] : 1;
  spillTakter([trinnAkkord(t), trinnAkkord(t)]);
}
function stoppKomp(){
  kompTimere.forEach(clearTimeout); kompTimere = [];
  stoppLyd(); merkSlot(-1); merkRute(-1);
}

$('rytmeHor').onclick = horRytmen;
$('rytmeTom').onclick = ()=>{
  stoppKomp();
  ruter = ruter.map(()=> '-');
  rytmeNavn = 'Egen rytme';
  tegnRuter(); tegnRytmeliste();
};
$('metronomToggle').onclick = ()=>{
  metronomPaa = !metronomPaa;
  const b = $('metronomToggle');
  b.setAttribute('aria-pressed', String(metronomPaa));
  b.textContent = metronomPaa ? 'Metronom på' : 'Metronom av';
};

const TEMPOVALG = [[70,'Rolig'],[90,'Middels'],[120,'Rask']];

function byggTempo(){
  $('tempovalg').innerHTML =
    `<span class="eyebrow">Tempo</span>` +
    TEMPOVALG.map(([t,n])=>`
      <button class="tempoknapp" data-tempo="${t}" aria-pressed="${t===kompTempo}">
        <span class="tk-navn">${n}</span><span class="tk-bpm">${t} bpm</span>
      </button>`).join('') +
    `<div class="bpmvelger">
       <button class="bpmpil" data-steg="-2" aria-label="Senk tempoet">−</button>
       <input id="bpmInput" type="number" min="40" max="200" step="1" value="${kompTempo}"
              aria-label="Slag per minutt">
       <span class="bpmlabel">bpm</span>
       <button class="bpmpil" data-steg="2" aria-label="Øk tempoet">+</button>
     </div>`;

  $('tempovalg').querySelectorAll('[data-tempo]').forEach(b=> b.onclick = ()=>{
    settTempo(+b.dataset.tempo);
  });
  $('tempovalg').querySelectorAll('[data-steg]').forEach(b=> b.onclick = ()=>{
    settTempo(kompTempo + +b.dataset.steg);
  });
  const inp = $('bpmInput');
  inp.oninput  = ()=> { const v = +inp.value; if(v>=40 && v<=200){ kompTempo = v; merkTempo(); } };
  inp.onchange = ()=> settTempo(+inp.value || kompTempo);
}
function settTempo(v){
  kompTempo = Math.max(40, Math.min(200, Math.round(v)));
  $('bpmInput').value = kompTempo;
  merkTempo();
}
function merkTempo(){
  $('tempovalg').querySelectorAll('[data-tempo]').forEach(b=>
    b.setAttribute('aria-pressed', String(+b.dataset.tempo === kompTempo)));
}

$('kompSpill').onclick = spillKomp;
$('kompStopp').onclick = stoppKomp;
$('kompTom').onclick   = ()=>{ stoppKomp(); kompRekke = []; tegnRekke(); };

/* ---------- Akkordvinduet som egen øving ---------- */
$('friLyd').onclick = ()=>{
  const r = jKlang().filter(x=>x.band!==null);
  if(!r.length) return;
  strum(r.map(x=>x.freq));
};
$('friTom').onclick = ()=>{
  S.dots = {}; S.barre = null; S.merker = {};
  tegnJakt();
};
$('friToner').onclick = ()=>{
  S.visToner = !S.visToner;
  const b = $('friToner');
  b.setAttribute('aria-pressed', String(S.visToner));
  b.textContent = S.visToner ? 'Tonenavn på' : 'Tonenavn av';
  tegnJakt();
};
/* Tar grepet du har funnet med over i jakten, hvis det er en akkord vi kjenner. */
$('friTilJakt').onclick = ()=>{
  const klang = jKlang().filter(k=>k.band!==null);
  if(!klang.length) return;
  const lavest = klang.reduce((a,b)=> a.midi<b.midi ? a : b);
  const funn = kjennAkkord(new Set(klang.map(k=>k.pc)), lavest.pc);
  const navn = funn ? TONENAVN[funn.rot] + (funn.f.s==='m' ? 'm' : '') : null;
  const durEllerMoll = funn && (funn.f.s==='' || funn.f.s==='m');
  if(!durEllerMoll){
    const v = $('friVindu').querySelector('.av-bass');
    v.textContent = 'Akkordjakten øver på dur og moll. Bygg en durakkord eller en mollakkord først.';
    return;
  }
  if(!jValgt.includes(navn)) jValgt.push(navn);
  jIdx = jValgt.indexOf(navn);
  $('jaktValg').hidden = true; $('jaktSpill').hidden = false;
  settModus('jakt');
  nyJakt();
};

/* ---------- modus ---------- */
const TAGLINJER = {
  akkord:'Bygg akkordbildet selv: rett streng, rett bånd, rett finger. Se hvilke toner grepet gir, og hør hvordan det klinger.',
  brett :'Fyll ut tonene fra løs streng til bånd 12. Du får noen holdepunkter — resten teller du deg fram til.',
  jakt  :'Samme akkord finnes mange steder på halsen. Finn så mange varianter du klarer.',
  fri   :'Sett fingre hvor du vil på halsen. Vinduet sier hva akkorden heter — med én gang.',
  komp  :'Velg en toneart, sett sammen akkorder som hører sammen, og hør hva rekka gjør.'
};
function settModus(m){
  stoppKomp();
  if(m==='fri')  S = friS;
  if(m==='jakt') S = jaktS;
  $('viewAkkord').hidden = m!=='akkord';
  $('viewBrett').hidden  = m!=='brett';
  $('viewFri').hidden    = m!=='fri';
  $('viewJakt').hidden   = m!=='jakt';
  $('viewKomp').hidden   = m!=='komp';
  document.querySelectorAll('.modecard').forEach(b=>
    b.setAttribute('aria-current', String(b.dataset.mode===m)));
  $('tagline').textContent = TAGLINJER[m];
  if(m==='brett') tegnBrett();
  if(m==='fri') tegnJakt();
  if(m==='jakt' && !$('jaktSpill').hidden) tegnJakt();
}
document.querySelectorAll('.modecard').forEach(b=> b.onclick = ()=> settModus(b.dataset.mode));

$('brettCheck').onclick = sjekkBrett;
$('brettClear').onclick = nyttBrett;
$('brettFasit').onclick = ()=>{
  brettFasitVist = !brettFasitVist;
  $('brettFasit').textContent = brettFasitVist ? 'Skjul fasit' : 'Vis fasit';
  brettMelding('hint', brettFasitVist ? 'Fasit vises i de tomme rutene' : 'Fasiten er skjult',
    [brettFasitVist
      ? 'De blasse tonene er ikke dine svar — skjul fasiten og fyll dem ut selv når du har sett på dem.'
      : 'Fyll ut resten av brettet.']);
  tegnBrett();
};
$('brettFjernFeil').onclick = ()=>{
  Object.keys(brettStatus).forEach(k=>{ if(brettStatus[k]==='bad'){ delete brettSvar[k]; delete brettStatus[k]; } });
  $('brettFjernFeil').hidden = true;
  brettMelding('hint','De gale rutene er tømt.',['Prøv dem på nytt.']);
  tegnBrett();
};
$('brettErase').onclick = ()=>{
  brettVisker = !brettVisker;
  $('brettErase').setAttribute('aria-pressed', String(brettVisker));
  tegnPiano();
};
$('fortegnToggle').onclick = ()=>{
  brukKryss = !brukKryss;
  const b = $('fortegnToggle');
  b.setAttribute('aria-pressed', String(brukKryss));
  b.textContent = brukKryss ? 'Kryss ♯' : 'Be-tegn ♭';
  tegnPiano(); tegnBrett();
};
$('brettLyd').onclick = ()=>{
  brettLydPaa = !brettLydPaa;
  const b = $('brettLyd');
  b.setAttribute('aria-pressed', String(brettLydPaa));
  b.textContent = brettLydPaa ? 'Lyd på' : 'Lyd av';
};

/* =========================================================================
   ORDLISTA — forklaringer skrevet til deg som bruker sida.
   o = oppslagsord, f = forklaring, t = ordformer som skal understrekes i teksten.
   ========================================================================= */

const ORDLISTE = [
{ g:'Delene i en sang', ord:[
  { o:'Intro', t:['intro','introen','introtemaet'],
    f:'Starten på låten, før sangen begynner. Ofte spilles refrengets akkorder allerede her, så du kjenner dem igjen når refrenget kommer.' },
  { o:'Vers', t:['vers','verset','versene','versets','verselinje','verselinjen'],
    f:'Delen som forteller historien. Teksten er ny hver gang, mens musikken er den samme.' },
  { o:'Pre-refreng', t:['pre-refreng','pre-refrenget'],
    f:'Den korte delen mellom verset og refrenget. Jobben dens er å bygge opp spenning, så refrenget kjennes som en utladning.' },
  { o:'Refreng', t:['refreng','refrenget','refrengets','refrengmelodien','refrengloopen'],
    f:'Delen som gjentas med samme tekst hver gang. Den bærer tittelen, og er som regel den du husker etterpå.' },
  { o:'Bridge', t:['bridge','bridgen'],
    f:'En del som bare kommer én gang, ofte etter andre refreng. Den bryter mønsteret, så det siste refrenget kjennes nytt igjen.' },
  { o:'Outro', t:['outro','outroen'],
    f:'Avslutningen. Noen låter stopper brått, andre gjentar en kort bit til lyden fader ut.' },
  { o:'Loop', t:['loop','loopen','loopene','looper','hook-loopen'],
    f:'En kort rekke akkorder som gjentas om og om igjen. De fleste popsanger bruker samme loop gjennom en hel del.' },
  { o:'Versloop', t:['versloop','versloopen'],
    f:'Loopen som går under verset. Den gjentas så lenge verset varer.' },
  { o:'Hook', t:['hook','hooken'],
    f:'Det som fester seg. En hook kan være en melodilinje, en tekstlinje eller et gitarriff — biten du nynner på etterpå.' },
  { o:'Gitarhook', t:['gitarhook','gitarhooken'],
    f:'En hook som spilles på gitar i stedet for å synges. Riffet er da selve det du husker fra låten.' },
  { o:'Melodi', t:['melodi','melodien','melodilinje','melodilinjen'],
    f:'Tonene du synger. Én tone om gangen, etter hverandre.' },
  { o:'Harmoni', t:['harmoni','harmonien','harmonisk','harmoniske'],
    f:'Akkordene under melodien — flere toner som klinger samtidig. Harmonien bestemmer om melodien høres glad, trist eller spent ut.' },
  { o:'Rytme', t:['rytme','rytmen'],
    f:'Hvordan tonene fordeler seg i tid: hva som kommer på slaget, hva som kommer mellom, og hvor lenge hver ting varer.' },
  { o:'Arrangement', t:['arrangement','arrangementet'],
    f:'Hvem som spiller hva. De samme akkordene kan låte helt ulikt når du legger til trommer, bass og kor. Da er det arrangementet som endrer seg, ikke harmonien.' },
  { o:'Driv', t:['driv','driver','drivende','framdrift'],
    f:'Følelsen av at musikken beveger seg framover og ikke står stille. Kommer ofte av jevn rytme, og av at akkordene ikke får hvile.' }
]},

{ g:'Hjem og bort — slik akkorder virker', ord:[
  { o:'Tonika', t:['tonika','tonikaen','molltonika','molltonikaen'],
    f:'Akkorden som er hjemme i tonearten. I C-dur er tonika C. Alt annet høres ut som om det er på vei til eller fra denne.' },
  { o:'Hjemme', t:['hjemme'],
    f:'Et bilde på tonika. Når musikken er hjemme, er den i ro og trenger ikke gå videre.' },
  { o:'Borte fra hjemme',
    f:'Når akkorden ikke er tonika. Da kjenner øret at noe mangler, og at musikken vil videre et sted.' },
  { o:'Subdominant', t:['subdominant','subdominanten'],
    f:'Fjerde trinn. Den første akkorden som tar deg bort hjemmefra — mykt, uten sterk spenning. I C-dur er det F.' },
  { o:'Dominant', t:['dominant','dominanten','dominantdrag','dominantdraget','dominantskyv'],
    f:'Femte trinn. Akkorden som trekker aller sterkest tilbake til tonika. I C-dur er det G.' },
  { o:'Ledetone', t:['ledetone','ledetonen'],
    f:'Tonen som ligger en halvtone under tonika og lener seg oppover mot den. I C-dur er det B. Det er ledetonen som gjør at dominanten drar så hardt hjem.' },
  { o:'Kadens', t:['kadens','kadensen','kadenser','kadensene','kadenserer'],
    f:'Slutten på en musikalsk setning. Akkurat som punktum og komma i språket forteller kadensen deg om noe er ferdig eller bare tar en pause.' },
  { o:'Avslutningskadens', t:['avslutningskadens','avslutningskadensen'],
    f:'Kadensen som avslutter en hel runde eller et helt vers. Punktumet, ikke kommaet.' },
  { o:'Kadensmotor', t:['kadensmotor','kadensmotoren'],
    f:'En akkordrekke som lager kadens etter kadens, så musikken hele tida er på vei mot en ny landing.' },
  { o:'Lande', t:['lande','lander','landing','landingen','landet'],
    f:'At musikken kommer fram til tonika og får hvile. Det motsatte er at den bare fortsetter uten å komme fram.' },
  { o:'Ankomst', t:['ankomst','ankomsten','ankommer'],
    f:'Øyeblikket der du kjenner at nå er vi framme. En loop som aldri går til tonika har ingen ankomst — den bare går rundt.' },
  { o:'Sirkle', t:['sirkler','sirkle'],
    f:'At akkordene går i ring uten å komme fram. Det gir bevegelse, men ingen hvile.' },
  { o:'«Det vugger i stedet for å reise»',
    f:'Et bilde: akkordene beveger seg, men de kommer aldri langt hjemmefra. Som å gynge på stedet i stedet for å gå et sted.' },
  { o:'Mykne', t:['mykner','mykne'],
    f:'Gjøre klangen mildere. Når mollparallellen kommer rett etter tonika, blir det litt vemodig uten at musikken forlater hjemme.' },
  { o:'«Trukket i stedet for skjøvet»',
    f:'To måter å komme hjem på. Andretrinnet trekker deg hjem mykt og glidende. Fjerdetrinnet dytter deg hjem med mer kraft.' },
  { o:'«Hardere drag hjem»',
    f:'At akkorden rett før tonika drar sterkere. Femtrinnet drar hardest, fordi ledetonen ligger i den.' },
  { o:'Turnaround', t:['turnaround','turnarounden'],
    f:'De siste taktene i en del, som snur musikken tilbake til starten så runden kan gjentas. Vanlig i blues og jazz.' }
]},

{ g:'Trinn, toner og slektskap', ord:[
  { o:'Trinn', t:['trinn','trinnet','trinnene'],
    f:'Nummeret en akkord har i tonearten. Første trinn er tonika, femte trinn er dominanten. Vi teller 1 til 7 oppover skalaen.' },
  { o:'Sekstrinnet', t:['sekstrinnet'],
    f:'Sjette trinn — mollakkorden som er i nær familie med tonika. I C-dur er det Am. Det er akkorden som kommer rett etter C i «Stand by Me» og gjør det litt vemodig.' },
  { o:'Grunntone', t:['grunntone','grunntonen','grunntonene'],
    f:'Tonen en akkord er bygd på og har navn etter. Grunntonen i G-dur er G. Det er som regel grunntonen du hører nederst i bassen.' },
  { o:'Ters', t:['ters','tersen'],
    f:'Den midterste tonen i akkorden. Den avgjør om akkorden er dur eller moll — stor ters gir dur, liten ters gir moll.' },
  { o:'Kvint', t:['kvint','kvinten'],
    f:'Den øverste tonen i en treklang. Den gir akkorden fylde, men bestemmer verken dur eller moll.' },
  { o:'Kvart', t:['kvart','kvarten','kvarter'],
    f:'Avstanden mellom to toner som ligger fire skalatrinn fra hverandre, for eksempel C til F. Går akkordene i kvarter, hopper de like langt hver gang: C → F → B♭.' },
  { o:'Kvintfall', t:['kvintfall','kvintfallet','kvintfallene'],
    f:'At grunntonen i den neste akkorden ligger en kvint lavere. D → G → C er to kvintfall etter hverandre. Øret hører det som at musikken faller på plass.' },
  { o:'Kvintsirkel', t:['kvintsirkel','kvintsirkelen','kvintsirkelkadensen'],
    f:'Alle tolv tonene satt opp slik at hvert steg er et kvintfall. Går du hele runden, ender du der du startet.' },
  { o:'Mollparallell', t:['mollparallell','mollparallellen'],
    f:'Mollakkorden som deler toner med durakkorden, på sjette trinn. C-dur og A-moll er parallelle: samme toner, ulik farge.' },
  { o:'Durparallell', t:['durparallell','durparallellen'],
    f:'Det samme sett fra andre siden: durakkorden som hører sammen med en mollakkord. A-moll og C-dur igjen.' },
  { o:'Rotasjon', t:['rotasjon','rotasjonen','rotert'],
    f:'Samme akkorder, men du starter et annet sted i rekka. C–G–Am–F og Am–F–C–G har nøyaktig de samme fire akkordene, men de høres helt ulike ut.' },
  { o:'Trinnvis klatring',
    f:'At grunntonene går oppover nabotrinn: 2 → 3 → 4. Det skyver musikken framover, som å gå opp en trapp.' },
  { o:'Bassfall', t:['bassfall','bassfallet'],
    f:'At den dypeste tonen går nedover trinn for trinn mens akkordene skifter. Det gir en rolig, glidende følelse.' },
  { o:'Pachelbels kanon', t:['Pachelbels kanon'],
    f:'Et musikkstykke fra 1600-tallet med en bestemt akkordrekke og et tydelig bassfall. Akkordrekka er lånt av hundrevis av popsanger siden.' },
  { o:'Kanonfall', t:['kanonfall','kanonfallet'],
    f:'Bassfallet fra Pachelbels kanon, brukt i en ny låt.' },
  { o:'2–3-hale',
    f:'Slutten på en akkordrekke der grunntonene klatrer fra andre til tredje trinn. En hale er det siste stykket — som halen på et dyr.' },
  { o:'Modal', t:['modalt','modal','modale'],
    f:'At musikken bruker en annen skala enn vanlig dur eller moll. Da mangler ofte ledetonen, og musikken slutter å dra hardt hjem. Den bare flyter.' },
  { o:'Modalt vers',
    f:'Et vers som er modalt: det har ikke det vanlige hjemdraget, så det høres eldre eller mer folkemusikkaktig ut. Når refrenget slår over i vanlig dur, kjennes det som et løft.' },
  { o:'Mixolydisk', t:['mixolydisk','mixolydiske'],
    f:'En skala som er dur, men med den sjuende tonen senket en halvtone. Da forsvinner ledetonen. Mye brukt i rock, blues og irsk folkemusikk.' },
  { o:'«Flatover»',
    f:'At akkordene beveger seg mot den flate siden, altså mot toner som senkes. Det er derfor ♭7-akkorden høres bluesete ut.' }
]},

{ g:'Å spille og synge', ord:[
  { o:'Falsett', t:['falsett','falsetten'],
    f:'Den lyse stemmen du får når du synger over ditt vanlige register. Den låter tynnere og luftigere.' },
  { o:'Sveve', t:['svever','sveve'],
    f:'At melodien ikke kjennes forankret. Det skjer ofte når akkordene under ikke lander noe sted.' },
  { o:'«Falsetten svever»',
    f:'Begge deler på én gang: stemmen er lys og luftig, og akkordene under kommer aldri hjem. Derfor kjennes refrenget som om det henger i lufta.' },
  { o:'Anslag', t:['anslag','anslaget','anslagsrytme','anslagsrytmen'],
    f:'Måten du slår an strengene på. Et nedslag går fra tykk mot tynn streng, et oppslag motsatt vei.' },
  { o:'Grunnslag', t:['grunnslag','grunnslaget','grunnslagene'],
    f:'Pulsen du teller og tapper foten til. I 4/4 er det fire grunnslag i hver takt.' },
  { o:'Underdeling', t:['underdeling','underdelinger','underdelingene'],
    f:'De mindre bitene et grunnslag deles i. To åttendedeler per slag i 4/4, tre i 6/8.' },
  { o:'Taktart', t:['taktart','taktarten'],
    f:'Hvor mange grunnslag det er i hver takt. 4/4 har fire, 3/4 har tre.' },
  { o:'Bpm', t:['bpm'],
    f:'Beats per minute — hvor mange grunnslag som går på ett minutt. 60 bpm er ett slag i sekundet.' },
  { o:'Metronom', t:['metronom','metronomen'],
    f:'En jevn klikkelyd som holder tempoet for deg mens du spiller.' }
]},

{ g:'På gitaren', ord:[
  { o:'Streng 1',  f:'Den tynneste, høy E. Helt til høyre i akkordskjemaet, øverst på gripebrettet.' },
  { o:'Streng 6',  f:'Den tykkeste, dyp E. Helt til venstre i akkordskjemaet, nederst på gripebrettet.' },
  { o:'Bånd',      t:['bånd','båndet','båndene'], f:'Rommet mellom to båndstaver, telt fra sadelen.' },
  { o:'Sadel',     t:['sadel','sadelen'], f:'Den tykke streken der de løse strengene begynner.' },
  { o:'Løs streng', f:'En streng som klinger uten at en finger trykker den ned. Merkes med O.' },
  { o:'Dempet streng', f:'En streng som ikke skal slås an i dette grepet. Merkes med X.' },
  { o:'B',         f:'Tonen mellom A♯ og C. I eldre norske noter heter den H — vi bruker B, som du finner på nett.' },
  { o:'Halvtone',  t:['halvtone','halvtoner','halvtonen'],
    f:'Ett bånd. Mellom E og F, og mellom B og C, er det bare en halvtone — derfor finnes det ingen tone imellom.' },
  { o:'Oktav',     t:['oktav','oktaven'],
    f:'Tolv bånd. Bånd 12 gir samme tone som den løse strengen, bare lysere.' },
  { o:'Båndmerke', t:['båndmerke','båndmerkene'],
    f:'Prikkene i gripebrettet på bånd 3, 5, 7, 9 og 12. Det er dem du navigerer etter.' },
  { o:'dim',       f:'Forminsket akkord. Skrives Edim, Adim … — «dim» er det du finner når du søker opp sanger på nett.' },
  { o:'Barré',     t:['barré','barrégrep','barréen'],
    f:'Å legge pekefingeren flatt over flere strenger i samme bånd, som en flyttbar sadel.' },
  { o:'Grunnstilling', t:['grunnstilling','grunnstillingen'],
    f:'Når grunntonen er den dypeste tonen i grepet. Da står akkorden støtt.' },
  { o:'Omvending', t:['omvending','omvendinger','omvendingen'],
    f:'Når en annen tone enn grunntonen ligger nederst. Samme akkord, men den står litt mer ustøtt. Skrives for eksempel E/B.' }
]}
];

/* ---------- understreking av ord i teksten ---------- */
let ORD_RE = null;
const ORD_MAP = new Map();
function byggOrdRegex(){
  const former = [];
  ORDLISTE.forEach(g => g.ord.forEach(o => (o.t||[]).forEach(f=>{
    former.push(f); ORD_MAP.set(f.toLowerCase(), o);
  })));
  former.sort((a,b)=> b.length - a.length);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  ORD_RE = new RegExp(
    `(?<![A-Za-zÆØÅæøå0-9-])(${former.map(esc).join('|')})(?![A-Za-zÆØÅæøå0-9-])`, 'gi');
}

function merkOrd(rot){
  if(!ORD_RE) byggOrdRegex();
  const brukt = new Set();
  const noder = [];
  const w = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.parentElement &&
      !n.parentElement.closest('a,button,.ordlenke,.eyebrow,.pk-tall,.ol-ord,.ordboks'))
      ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
  });
  while(w.nextNode()) noder.push(w.currentNode);

  noder.forEach(n=>{
    const tekst = n.nodeValue;
    if(!tekst || !tekst.trim()) return;
    ORD_RE.lastIndex = 0;
    const frag = document.createDocumentFragment();
    let sist = 0, m, fant = false;
    while((m = ORD_RE.exec(tekst)) !== null){
      const key = m[1].toLowerCase();
      if(brukt.has(key)) continue;
      brukt.add(key); fant = true;
      frag.append(tekst.slice(sist, m.index));
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'ordlenke'; b.dataset.ord = key;
      b.setAttribute('aria-label', `Forklaring: ${m[1]}`);
      b.textContent = m[1];
      frag.append(b);
      sist = m.index + m[1].length;
    }
    if(!fant) return;
    frag.append(tekst.slice(sist));
    n.parentNode.replaceChild(frag, n);
  });
}

/* ---------- forklaringsboksen ---------- */
function visOrdboks(knapp){
  const o = ORD_MAP.get(knapp.dataset.ord);
  if(!o) return;
  document.querySelectorAll('.ordlenke.aktiv').forEach(x=> x.classList.remove('aktiv'));
  knapp.classList.add('aktiv');
  const boks = $('ordboks');
  $('ordboksOrd').textContent = o.o;
  $('ordboksTekst').textContent = o.f;
  boks.hidden = false;
  boks.style.left = '0px'; boks.style.top = '0px';
  const r = knapp.getBoundingClientRect();
  const bredde = boks.getBoundingClientRect().width;
  boks.style.left = Math.min(Math.max(12, r.left - 10), window.innerWidth - bredde - 12) + 'px';
  boks.style.top  = (r.bottom + 8) + 'px';
  const h = boks.getBoundingClientRect().height;
  if(r.bottom + 8 + h > window.innerHeight - 12)
    boks.style.top = Math.max(12, r.top - h - 8) + 'px';
}
function lukkOrdboks(){
  $('ordboks').hidden = true;
  document.querySelectorAll('.ordlenke.aktiv').forEach(x=> x.classList.remove('aktiv'));
}
document.addEventListener('click', e=>{
  const l = e.target.closest('.ordlenke');
  if(l){ visOrdboks(l); return; }
  if(!e.target.closest('#ordboks')) lukkOrdboks();
});
document.addEventListener('keydown', e=>{ if(e.key==='Escape') lukkOrdboks(); });

/* ---------- selve ordlista ---------- */
const ordId = s => 'ord-' + s.toLowerCase().replace(/[^a-zæøå0-9]+/g,'-').replace(/^-|-$/g,'');
function tegnOrdlista(filter){
  const f = (filter||'').trim().toLowerCase();
  let treff = 0;
  $('ordInnhold').innerHTML = ORDLISTE.map(g=>{
    const ord = g.ord.filter(o=> !f ||
      o.o.toLowerCase().includes(f) || o.f.toLowerCase().includes(f) ||
      (o.t||[]).some(x=> x.toLowerCase().includes(f)));
    treff += ord.length;
    if(!ord.length) return '';
    return `<section class="ol-gruppe"><h4>${g.g}</h4><dl class="ol-rutenett">` +
      ord.map(o=>`<div class="ol-ord${f?' treff':''}" id="${ordId(o.o)}">
        <dt>${o.o}</dt><dd>${o.f}</dd></div>`).join('') +
      `</dl></section>`;
  }).join('');
  $('ordTomt').hidden = treff > 0;
}
$('ordSok').oninput = e => tegnOrdlista(e.target.value);
$('ordlukk').onclick = lukkOrdboks;

/* =========================  START  ========================= */
$('toggleTones').onclick = () => {
  visToner = !visToner;
  const b = $('toggleTones');
  b.setAttribute('aria-pressed', String(visToner));
  b.textContent = visToner ? 'Tonenavn på' : 'Tonenavn av';
  tegn();
};
$('check').onclick   = sjekk;
$('hint').onclick    = gieHint;
$('clear').onclick   = () => { dots=[]; marks={}; markStatus={}; fasitVist=false;
                               $('reveal').textContent='Vis fasit';
                               melding('hint','Skjemaet er nullstilt.',['Sett i gang på nytt.']); tegn(); };
$('reveal').onclick  = visFasit;
$('playMine').onclick= spillMitt;
$('playSong').onclick= spillRekka;
$('restart').onclick = () => { lost=[]; oppgaveIdx=0; byggChips(); nyOppgave(); };
$('next').onclick    = () => {
  let i = oppgaveIdx;
  for(let k=1;k<=sang().akkorder.length;k++){
    const j = (oppgaveIdx+k) % sang().akkorder.length;
    if(!lost.includes(j)){ i=j; break; }
  }
  oppgaveIdx = i; byggChips(); nyOppgave();
};

byggSangvalg();
byggChips();
byggFingerknapper();
byggHand();
byggVerktoy();
velgVerktoy({type:'finger', finger:1});
nyOppgave();

byggBrettChips();
tegnPiano();
nyttBrett();
byggValgChips();
koblVerktoy($('jaktTools'));
koblVerktoy($('friTools'));
koblTastatur('jakt');
koblTastatur('fri');
S = friS; tegnJakt(); S = jaktS;
byggToneartChips();
byggTempo();
byggTaktChips();
tegnRuter();
tegnRytmeliste();
tegnKomp();
tegnOrdlista('');
document.querySelectorAll('.rytmehint, .jakt-tools .sub, .piano-side .sub').forEach(merkOrd);
settModus('akkord');
