// venstre → høyre i skjemaet: streng 6, 5, 4, 3, 2, 1
const STRENGER = [
  { nr:6, navn:'E', midi:40 },
  { nr:5, navn:'A', midi:45 },
  { nr:4, navn:'D', midi:50 },
  { nr:3, navn:'G', midi:55 },
  { nr:2, navn:'B', midi:59 },
  { nr:1, navn:'E', midi:64 }
];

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
const toneNavn = pc => TONENAVN[pc];
const BX0 = 46, BNUT = 104;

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
function nyHals(svgId, vinduId, fri){
  return { dots:{}, barre:null, merker:{}, verktoy:'grep', visToner:true,
           cur:{ r:0, f:1 }, svg:svgId, vindu:vinduId, fri:!!fri };
}
const friS  = nyHals('fri',  'friVindu',    true);
const jaktS = nyHals('jakt', 'akkordvindu', false);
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
  jakt  :'Samme akkord finnes mange steder på halsen. Finn så mange varianter du klarer.',
  fri   :'Sett fingre hvor du vil på halsen. Vinduet sier hva akkorden heter — med én gang.'
};
function settModus(m){
  stoppLyd();
  if(m==='fri')  S = friS;
  if(m==='jakt') S = jaktS;
  $('viewFri').hidden    = m!=='fri';
  $('viewJakt').hidden   = m!=='jakt';
  document.querySelectorAll('.modecard').forEach(b=>
    b.setAttribute('aria-current', String(b.dataset.mode===m)));
  $('tagline').textContent = TAGLINJER[m];
  if(m==='fri') tegnJakt();
  if(m==='jakt' && !$('jaktSpill').hidden) tegnJakt();
}
document.querySelectorAll('.modecard').forEach(b=> b.onclick = ()=> settModus(b.dataset.mode));

/* =========================================================================
   ORDLISTA — forklaringer skrevet til deg som bruker sida.
   o = oppslagsord, f = forklaring, t = ordformer som skal understrekes i teksten.
   ========================================================================= */

const ORDLISTE = [
{ g:'Tonene i en akkord', ord:[
  { o:'Grunntone', t:['grunntone','grunntonen','grunntonene'],
    f:'Tonen en akkord er bygd på og har navn etter. Grunntonen i G-dur er G. Det er som regel grunntonen du hører nederst i bassen.' },
  { o:'Ters', t:['ters','tersen'],
    f:'Den midterste tonen i akkorden. Den avgjør om akkorden er dur eller moll — stor ters gir dur, liten ters gir moll.' },
  { o:'Kvint', t:['kvint','kvinten'],
    f:'Den øverste tonen i en treklang. Den gir akkorden fylde, men bestemmer verken dur eller moll.' }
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
byggValgChips();
koblVerktoy($('jaktTools'));
koblVerktoy($('friTools'));
koblTastatur('jakt');
koblTastatur('fri');
S = friS; tegnJakt(); S = jaktS;
tegnOrdlista('');
document.querySelectorAll('.jakt-tools .sub').forEach(merkOrd);
settModus('fri');
