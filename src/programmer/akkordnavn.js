/* Finner navnet på en akkord ut fra tonene. Deles av Akkordvinduet og Akkordjakten.
   s = det som står etter grunntonen, iv = halvtoner fra grunntonen, no = forklaring */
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

/* ---------- skrivemåte ---------- */
const ROT_DUR = ["C", "D♭", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"];
const ROT_MOLL = ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "G♯", "A", "B♭", "B"];
const HVIT = [["C", 0], ["D", 2], ["E", 4], ["F", 5], ["G", 7], ["A", 9], ["B", 11]];
const ROLLE = ["grunntone", "liten none", "none", "liten ters", "stor ters", "kvart", "senket kvint", "kvint", "hevet kvint", "sekst", "liten septim", "stor septim"];
const STEG = [0, 1, 1, 2, 2, 3, 4, 4, 4, 5, 6, 6];
/* Hver tone i akkorden skrives ut fra grunntonen, så C-moll får E♭ og ikke D♯ */
function toneI(rot, i, s) {
  let steg = STEG[i], rolle = ROLLE[i];
  if (s === "dim7" && i === 9) [steg, rolle] = [6, "forminsket septim"];
  if (s === "7♯9" && i === 3) [steg, rolle] = [1, "hevet none"];
  if (s === "sus2" && i === 2) rolle = "sekund";
  const nr = HVIT.findIndex((x) => x[0] === rot[0]), rotPc = (HVIT[nr][1] + (rot[1] === "♯" ? 1 : rot[1] === "♭" ? 11 : 0)) % 12;
  const p = (rotPc + i) % 12, [b, hvit] = HVIT[(nr + steg) % 7], avvik = ((p - hvit + 18) % 12) - 6;
  return { pc: p, rolle, navn: navn(b, avvik, p) };
}

/* Enkle navn: C♭ og E♯ skrives som B og F */
const navn = (b, avvik, p) => (avvik === 0 ? b : avvik === 1 && !"EB".includes(b) ? b + "♯" : avvik === -1 && !"CF".includes(b) ? b + "♭" : KRYSS[p]);
