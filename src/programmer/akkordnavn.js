/* Finner navnet på en akkord ut fra tonene. Deles av Akkordvinduet og Akkordverkstedet.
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
