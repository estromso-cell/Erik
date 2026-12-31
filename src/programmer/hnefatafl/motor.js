// Regelmotor for tafl-spill. Ingen avhengigheter; brukes likt i siden, i worker og i Node.
function Motor(R){
  // Regelobjekt: bytt dette for å spille en annen variant.
  R = R || {
    navn:'Brandubh', n:7,
    start:['...A...','...A...','...D...','AADKDAA','...D...','...A...','...A...'],
    maal:'hjorne',          // 'hjorne' | 'kant'
    forst:1,                // 1 = angriperne begynner
    kongeSider:2,           // sider som trengs ute på brettet (2 | 4)
    kongeVedTrone:2,        // sider når kongen står rett ved tronen (2 | 3)
    troneFiendtligKonge:false,
    gjentak:3               // den som lager samme stilling så mange ganger, taper
  };
  const n=R.n, N=n*n, A=1, D=2, K=3, trone=(N-1)/2;
  const hj=[0,n-1,N-n,N-1];
  const erHj=new Uint8Array(N); if(R.maal==='hjorne') hj.forEach(c=>erHj[c]=1);
  const spes=new Uint8Array(N); spes[trone]=1; hj.forEach(c=>{if(erHj[c])spes[c]=1});
  const kant=new Uint8Array(N), nabo=[], stral=[];
  for(let s=0;s<N;s++){
    const r=s/n|0,c=s%n; if(!r||!c||r===n-1||c===n-1) kant[s]=1;
    nabo[s]=[[-1,0],[1,0],[0,-1],[0,1]].map(([a,b])=>{const y=r+a,x=c+b;return y<0||x<0||y>=n||x>=n?-1:y*n+x});
    stral[s]=[[-1,0],[1,0],[0,-1],[0,1]].map(([a,b])=>{const l=[];let y=r+a,x=c+b;while(y>=0&&x>=0&&y<n&&x<n){l.push(y*n+x);y+=a;x+=b}return l});
  }
  const maalrute=s=>R.maal==='kant'?!!kant[s]:!!erHj[s];
  const side=p=>p===A?1:p?2:0;
  const start=()=>Uint8Array.from(R.start.join(''),c=>({A:1,D:2,K:3}[c]||0));
  // Zobrist
  let frø=20261216; const rnd=()=>{frø^=frø<<13;frø^=frø>>>17;frø^=frø<<5;return frø>>>0};
  const z1=new Uint32Array(N*4),z2=new Uint32Array(N*4);for(let i=0;i<N*4;i++){z1[i]=rnd();z2[i]=rnd()}
  function nokkel(b,s){let x=s===1?0x5bd1e995:0,y=x;for(let i=0;i<N;i++)if(b[i]){x^=z1[i*4+b[i]];y^=z2[i*4+b[i]]}return (x>>>0)*2097152+(y&0x1fffff)}

  function trekkFra(b,f){
    const p=b[f],ut=[]; if(!p)return ut;
    for(const l of stral[f])for(const t of l){ if(b[t])break; if(spes[t]&&p!==K){if(t===trone)continue;break} ut.push(t)}
    return ut;
  }
  function alle(b,s){const ut=[];for(let f=0;f<N;f++)if(b[f]&&side(b[f])===s)for(const t of trekkFra(b,f))ut.push(f*N+t);return ut}
  // Er ruten o en «klemmebrikke» mot en vanlig brikke på siden mot?
  function klemmer(b,o,mot){
    if(o<0)return false; if(b[o])return side(b[o])!==mot || (o===trone&&mot===1);
    if(erHj[o])return true;
    return o===trone; // tom trone er fiendtlig for begge
  }
  function kongeTatt(b,k,fra){ // fra: retningen (0-3) sett fra kongen der angriperen flyttet inn
    const nb=nabo[k], ang=o=>o>=0&&(b[o]===A||erHj[o]===1||(o===trone&&R.troneFiendtligKonge));
    if(k===trone) return nb.every(ang);
    if(nb.includes(trone)&&R.kongeVedTrone===3) return nb.every(o=>o===trone||ang(o));
    if(R.kongeSider===4) return nb.every(o=>ang(o)||o===trone);
    return ang(nb[fra^1]);
  }
  // Utfører trekket på b. Gir liste over tatte brikker [rute,type].
  function flytt(b,m){
    const f=m/N|0,t=m%N,p=b[f],s=side(p),tatt=[];
    b[f]=0;b[t]=p;
    for(let d=0;d<4;d++){const x=nabo[t][d]; if(x<0||!b[x]||side(b[x])===s)continue;
      if(b[x]===K){ if(kongeTatt(b,x,d^1)) tatt.push([x,K]) }
      else if(klemmer(b,nabo[x][d],side(b[x]))) tatt.push([x,b[x]]);
    }
    for(const [x] of tatt)b[x]=0;
    return tatt;
  }
  function angre(b,m,tatt){const f=m/N|0,t=m%N;b[f]=b[t];b[t]=0;for(const [x,p] of tatt)b[x]=p}
  // Ubrutt ring: ingen forsvarer kan nå kanten selv om alle forsvarere regnes som luft.
  const sett=new Int32Array(N),ko=new Int32Array(N);let merke=0;
  function omringet(b){
    merke++;let h=0,e=0;
    for(let s=0;s<N;s++)if(kant[s]&&b[s]!==A){if(b[s])return false;sett[s]=merke;ko[e++]=s}
    while(h<e){const s=ko[h++];for(const x of nabo[s])if(x>=0&&sett[x]!==merke&&b[x]!==A){if(b[x])return false;sett[x]=merke;ko[e++]=x}}
    return true;
  }
  // Slutt etter at `s` har flyttet. Gir null eller {vinner,grunn}
  function slutt(b,m,tatt,s,antall){
    const t=m%N;
    if(b[t]===K&&maalrute(t))return{vinner:2,grunn:'hjorne'};
    if(tatt.some(x=>x[1]===K))return{vinner:1,grunn:'konge'};
    if(s===1&&omringet(b))return{vinner:1,grunn:'ring'};
    if(antall>=R.gjentak)return{vinner:3-s,grunn:'gjentak'};
    if(!alle(b,3-s).length)return{vinner:s,grunn:'last'};
    return null;
  }
  // Åpne veier for kongen: målruter han når i ett trekk
  function apne(b){const k=b.indexOf(K);return k<0?[]:trekkFra(b,k).filter(maalrute)}
  // Egne brikker motstanderen kan ta i neste trekk
  function truet(b,s){const ut=new Set();for(const m of alle(b,3-s)){const t=flytt(b,m);t.forEach(x=>ut.add(x[0]));angre(b,m,t)}return[...ut]}

  /* ---------- Søk ---------- */
  const MATT=100000, V={A:60,D:130,vei:260,to:70,fri:5,hjv:22};
  const vakt=new Uint8Array(N); // ruter som stenger et hjørne godt
  if(n>=7)hj.forEach(c=>{const r=c/n|0,k=c%n,dr=r?-1:1,dk=k?-1:1;vakt[(r+dr)*n+k+dk]=1;vakt[(r+2*dr)*n+k]=1;vakt[r*n+k+2*dk]=1;vakt[(r+dr)*n+k]=1;vakt[r*n+k+dk]=1});
  function verdi(b,s){ // sett fra den som skal flytte
    let v=0,k=-1; for(let i=0;i<N;i++){const p=b[i];if(p===A)v-=V.A-(-V.hjv*vakt[i]);else if(p===D)v+=V.D;else if(p===K)k=i}
    const kt=trekkFra(b,k);let en=0,to=0;
    for(const t of kt)if(maalrute(t))en++;
    if(en&&s===2)return MATT-50;
    if(en>1)return -(MATT-60)*1;
    for(const t of kt){for(const l of stral[t]){for(const u of l){if(u!==k&&b[u])break;if(maalrute(u)){to++;break}}}}
    v+=en*V.vei+Math.min(to,4)*V.to+kt.length*V.fri;
    return s===2?v:-v;
  }
  let noder=0,frist=0,tt=new Map(),hist=null,stopp=false;
  const killer=new Int32Array(64), god=new Int32Array(N*N);
  function sok(b,s,dyb,al,be,ply){
    if((++noder&1023)===0&&frist&&Date.now()>frist){stopp=true}
    if(stopp)return 0;
    if(dyb<=0)return verdi(b,s);
    const key=nokkel(b,s),e=tt.get(key),al0=al;let best=-1;
    if(e){best=e.m;if(e.d>=dyb||Math.abs(e.v)>MATT-40&&e.f===0){let v=e.v;
      if(v>MATT-200)v-=ply;else if(v<-MATT+200)v+=ply;
      if(e.f===0||e.f===1&&v>=be||e.f===2&&v<=al)return v}}
    const ms=alle(b,s); if(!ms.length)return-(MATT-ply);
    const ord=ms.map(m=>{const t=m%N,p=b[m/N|0];return m===best?1e9:(p===K&&maalrute(t)?1e8:0)+(m===killer[ply]?1e6:0)+(p===K?200:0)+god[m]});
    const idx=ms.map((_,i)=>i).sort((x,y)=>ord[y]-ord[x]);
    let bv=-Infinity,bm=-1;
    for(const i of idx){const m=ms[i];const tatt=flytt(b,m),t=m%N;let v;
      if(b[t]===K&&maalrute(t)||tatt.some(x=>x[1]===K)||(s===1&&omringet(b)))v=MATT-ply-1;
      else{const g=hist&&hist.get(nokkel(b,3-s));
        if(g>=R.gjentak-1)v=-(MATT-ply-1);
        else v=-sok(b,3-s,dyb-1,-be,-al,ply+1)}
      angre(b,m,tatt); if(stopp)return 0;
      if(v>bv){bv=v;bm=m} if(v>al)al=v;
      if(al>=be){killer[ply]=m;god[m]+=dyb*dyb;break}
    }
    let lv=bv;if(lv>MATT-200)lv+=ply;else if(lv<-MATT+200)lv-=ply;
    if(tt.size>600000)tt.clear();
    tt.set(key,{v:lv,d:dyb,m:bm,f:bv>=be?1:bv<=al0?2:0});
    return bv;
  }
  function nyttSok(h,ms){noder=0;stopp=false;frist=ms?Date.now()+ms:0;tt=new Map();hist=h||null;killer.fill(0);god.fill(0)}
  // Poeng for hvert lovlig trekk på fast dybde
  function vurder(b,s,dyb,h,ms){
    b=Uint8Array.from(b);nyttSok(h,0);if(ms)frist=Date.now()+ms;
    let ut=[];
    for(let d=1;d<=dyb;d++){const ny=[];
      for(const m of (ut.length?ut.map(x=>x.m):alle(b,s))){
        const tatt=flytt(b,m);let v;const t=m%N;
        if(b[t]===K&&maalrute(t)||tatt.some(x=>x[1]===K)||(s===1&&omringet(b)))v=MATT-1;
        else{const g=h&&h.get(nokkel(b,3-s));v=g>=R.gjentak-1?-(MATT-1):-sok(b,3-s,d-1,-MATT,MATT,1)}
        angre(b,m,tatt);if(stopp)break;ny.push({m,v})}
      if(stopp)break;ut=ny.sort((x,y)=>y.v-x.v)}
    return ut;
  }
  // Beste trekk: nivå 1 (lett), 2 (middels), 3 (sterk)
  function velg(b,s,niva,h,tid){
    b=Uint8Array.from(b);const r=Math.random;
    if(niva<3){const l=vurder(b,s,niva===1?1:3,h);const slakk=niva===1?90:18;
      const a=l.filter(x=>x.v>=l[0].v-slakk&&(l[0].v<MATT-200||x.v===l[0].v));return a[r()*a.length|0].m}
    nyttSok(h,tid||1200);let best=null;
    const ms=alle(b,s).sort(()=>r()-.5);let rek=ms;
    for(let d=1;d<=14;d++){let al=-MATT*2,bm=-1;
      for(const m of rek){const tatt=flytt(b,m),t=m%N;let v;
        if(b[t]===K&&maalrute(t)||tatt.some(x=>x[1]===K)||(s===1&&omringet(b)))v=MATT-1;
        else{const g=h&&h.get(nokkel(b,3-s));v=g>=R.gjentak-1?-(MATT-1):-sok(b,3-s,d-1,-MATT*2,-al,1)}
        angre(b,m,tatt);if(stopp)break;if(v>al){al=v;bm=m}}
      if(bm>=0&&(!stopp||bm!==-1)){if(!stopp||best===null||bm===rek[0]||al>-MATT*2)best=bm;rek=[bm,...rek.filter(x=>x!==bm)]}
      velg.dybde=d;velg.v=al;
      if(stopp||Math.abs(al)>MATT-200)break}
    return best;
  }
  // Oppgaver: kan s tvinge seier på k egne trekk?  Ren sannhet, ingen skjønn.
  function tvinger(b,s,k){
    const ms=alle(b,s);
    if(s===2){if(apne(b).length)return true;if(k===1)return ms.some(m=>{const t=flytt(b,m),q=!alle(b,1).length;angre(b,m,t);return q})}
    for(const m of ms)if(holder(b,s,m,k))return true;return false;
  }
  function holder(b,s,m,k){ // er trekket m starten på tvungen seier på k trekk?
    const tatt=flytt(b,m);let ok;
    if(slutt(b,m,tatt,s,0))ok=true;
    else if(k<=1)ok=false;
    else{ok=true;
      if(s===1&&apne(b).length)ok=false; // kongen slipper ut
      else if(s===2){ // uten trussel mot hjørnet er det sjelden tvang; sjekk likevel alt
        for(const q of alle(b,1)){const t2=flytt(b,q);const u=slutt(b,q,t2,1,0);const r=!u&&tvinger(b,2,k-1);angre(b,q,t2);if(!r){ok=false;break}}
      }else for(const q of alle(b,2)){const t2=flytt(b,q);const u=slutt(b,q,t2,2,0);const r=!u||u.vinner===1?(u?true:tvinger(b,1,k-1)):false;angre(b,q,t2);if(!r){ok=false;break}}
    }
    angre(b,m,tatt);return ok;
  }
  const navn=s=>'abcdefghijklmnopqrs'[s%n]+(n-(s/n|0));
  return{R,n,N,A,D,K,trone,hj,erHj,start,side,trekkFra,alle,flytt,angre,slutt,omringet,nokkel,apne,truet,maalrute,vurder,velg,tvinger,holder,navn,MATT,verdi,noder:()=>noder};
}
