{
//<core>
class FFT{
  constructor(n){this.n=n;this.rev=new Uint32Array(n);const b=Math.log2(n);for(let i=0;i<n;i++){let r=0;for(let j=0;j<b;j++)r|=((i>>j)&1)<<(b-1-j);this.rev[i]=r}
    this.cos=new Float32Array(n/2);this.sin=new Float32Array(n/2);for(let i=0;i<n/2;i++){this.cos[i]=Math.cos(2*Math.PI*i/n);this.sin[i]=-Math.sin(2*Math.PI*i/n)}}
  run(re,im){const n=this.n,rv=this.rev;for(let i=0;i<n;i++){const j=rv[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
    for(let s=2;s<=n;s<<=1){const h=s>>1,st=n/s;for(let i=0;i<n;i+=s)for(let k=0;k<h;k++){const c=this.cos[k*st],si=this.sin[k*st],a=i+k,b=a+h;
      const tr=re[b]*c-im[b]*si,ti=re[b]*si+im[b]*c;re[b]=re[a]-tr;im[b]=im[a]-ti;re[a]+=tr;im[a]+=ti}}}
}
const KB=.3,KF=.3;
class Detector{
  constructor(sr){
    this.sr=sr;this.hop=512;this.n=1024;this.fps=sr/512;
    this.frame=new Float32Array(1024);this.pend=new Float32Array(512);this.pn=0;
    this.win=new Float32Array(1024).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/1023));
    this.re=new Float32Array(1024);this.im=new Float32Array(1024);this.prev=new Float32Array(513);this.fft=new FFT(1024);
    this.maxBin=Math.min(511,Math.round(9000/(sr/1024)));
    this.env=[];this.envT=[];this.cap=Math.round(this.fps*10);
    this.onsets=[];this.sens=.5;this.rmsDb=-100;this.slowDb=-100;this.floorDb=-70;this.longDb=-100;this.lastOn=-1;this.globalMean=0;
    this.levels=[];this.onOnset=null;
    // chroma / key
    this.R=new Float32Array(4096);this.rp=0;this.hops=0;this.fft4=new FFT(4096);this.re4=new Float32Array(4096);this.im4=new Float32Array(4096);
    this.win4=new Float32Array(4096).map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/4095));
    this.pcOf=new Int8Array(2049).fill(-1);for(let k=1;k<2049;k++){const f=k*sr/4096;if(f>=70&&f<=2000)this.pcOf[k]=((Math.round(12*Math.log2(f/440))+69)%12+12)%12}
    this.chroma=new Float32Array(12);this.bass=new Float32Array(12);this.first=new Float32Array(12);this.chromaN=0;this.cf=[];
  }
  feed(x,t0){
    for(let i=0;i<x.length;i++){this.R[this.rp]=x[i];this.rp=(this.rp+1)&4095;this.pend[this.pn++]=x[i];if(this.pn===512){this.frame.copyWithin(0,512);this.frame.set(this.pend,512);this.pn=0;this.step(t0+(i+1)/this.sr-512/this.sr)}}
  }
  step(t){
    const f=this.frame,re=this.re,im=this.im,w=this.win;let s=0,pk=0;
    for(let i=512;i<1024;i++){const v=f[i];s+=v*v;const a=Math.abs(v);if(a>pk)pk=a}
    const db=10*Math.log10(s/512+1e-12);
    for(let i=0;i<1024;i++){re[i]=f[i]*w[i];im[i]=0}
    this.fft.run(re,im);
    let flux=0;const pr=this.prev;
    for(let k=2;k<=this.maxBin;k++){const m=Math.log(1+1000*Math.sqrt(re[k]*re[k]+im[k]*im[k]));const d=m-pr[k];if(d>0)flux+=d;pr[k]=m}
    // gate very quiet frames so noise doesn't count
    const gate=-62+(1-this.sens)*18;
    if(db<gate)flux*=.1;
    if(++this.hops%4===0&&db>gate+4)this.chromaFrame(t);
    this.env.push(flux);this.envT.push(t);if(this.env.length>this.cap){this.env.shift();this.envT.shift()}
    if(this.rmsDb>this.floorDb+10){this.snd=(this.snd||0)+1;this.longDb=this.longDb<-90?this.rmsDb:this.longDb+(this.rmsDb-this.longDb)/Math.min(this.fps*15,this.snd)}
    this.levels.push({t,pk});if(this.levels.length>400)this.levels.shift();
    // loudness tracking
    this.rmsDb=db>this.rmsDb?db*.5+this.rmsDb*.5:db*.03+this.rmsDb*.97;
    if(this.rmsDb<this.floorDb)this.floorDb=Math.max(-80,this.rmsDb);else this.floorDb+=.002;
        this.globalMean=this.globalMean*.995+flux*.005;
    // peak picking on previous frame
    const n=this.env.length;if(n<12)return;
    const a=this.env[n-3],b=this.env[n-2],c=this.env[n-1],tb=this.envT[n-2];
    let m=0;const L=Math.min(n,Math.round(this.fps*.35));for(let i=n-L;i<n;i++)m+=this.env[i];m/=L;
    const thr=m*1.25+this.globalMean*(.35+(1-this.sens)*.9);
    if(b>a&&b>=c&&b>thr&&tb-this.lastOn>.07){this.lastOn=tb;const o={t:tb,v:b};this.onsets.push(o);if(this.onsets.length>200)this.onsets.shift();this.onOnset&&this.onOnset(o)}
  }
  chromaFrame(t){
    const re=this.re4,im=this.im4,R=this.R,w=this.win4;
    for(let i=0;i<4096;i++){re[i]=R[(this.rp+i)&4095]*w[i];im[i]=0}
    this.fft4.run(re,im);
    const m=new Float32Array(2049);for(let k=1;k<2049;k++)m[k]=Math.sqrt(re[k]*re[k]+im[k]*im[k]);
    const c=new Float32Array(12),bs=new Float32Array(12);let s=0,sb=0;
    for(let k=2;k<2048;k++){const p=this.pcOf[k];if(p<0)continue;if(m[k]>m[k-1]&&m[k]>=m[k+1]){const v=Math.sqrt(m[k]);c[p]+=v;s+=v;if(k*this.sr/4096<260){bs[p]+=v;sb+=v}}}
    if(s<=0)return;for(let i=0;i<12;i++){c[i]/=s;this.chroma[i]=this.chroma[i]*.997+c[i];if(sb>0){this.bass[i]=this.bass[i]*.997+bs[i]/sb;if(this.chromaN<35)this.first[i]+=bs[i]/sb}}
    this.chromaN++;this.cf.push({t,c});if(this.cf.length>320)this.cf.shift();
  }
  key(){
    if(this.chromaN<40)return null;
    const MA=[.748,.06,.488,.082,.67,.46,.096,.715,.104,.366,.057,.4],MI=[.712,.084,.474,.618,.049,.46,.105,.747,.404,.067,.133,.33];
    const x=this.chroma,corr=(p,r)=>{let mx=0,mp=0;for(let i=0;i<12;i++){mx+=x[i];mp+=p[i]}mx/=12;mp/=12;let a=0,b=0,c=0;for(let i=0;i<12;i++){const dx=x[(i+r)%12]-mx,dp=p[i]-mp;a+=dx*dp;b+=dx*dx;c+=dp*dp}return a/Math.sqrt(b*c+1e-12)};
    let bt=0;for(let i=0;i<12;i++)bt+=this.bass[i];const bn=i=>(bt>0?this.bass[i]/bt:0)+KF/KB*this.first[i]/35;
    const all=[];for(let r=0;r<12;r++){all.push({tonic:r,minor:false,r:corr(MA,r)+KB*bn(r)});all.push({tonic:r,minor:true,r:corr(MI,r)+KB*bn(r)})}
    all.sort((a,b)=>b.r-a.r);return{...all[0],margin:all[0].r-all[1].r};
  }
  loud(){if(this.longDb<-90||this.rmsDb<this.floorDb+6)return 0;return Math.max(0,Math.min(1,.5+(this.rmsDb-this.longDb)/14))}
  // tempo from autocorrelation of the onset envelope; returns {P,conf}
  tempo(now,hint){
    const fps=this.fps,N=this.env.length;const L=Math.min(N,Math.round(fps*8));if(L<fps*3)return null;
    const e=new Float32Array(L);let mean=0;for(let i=0;i<L;i++){e[i]=this.env[N-L+i];mean+=e[i]}mean/=L;
    for(let i=0;i<L;i++)e[i]=Math.max(0,e[i]-mean);
    const lo=Math.floor(fps*60/200),hi=Math.ceil(fps*60/55),r=new Float32Array(hi*2+2);
    for(let l=lo;l<=Math.min(hi*2+1,L-1);l++){let s=0;for(let i=l;i<L;i++)s+=e[i]*e[i-l];r[l]=s/(L-l)}
    let best=-1,bl=0,sum=0,cnt=0;const sc=new Float32Array(hi+2);
    for(let l=lo;l<=hi;l++){const bpm=60*fps/l;const pri=Math.exp(-.5*(Math.log2(bpm/108)/.85)**2);
      const v=(r[l]+.5*(r[2*l]||0)+.25*(r[Math.round(l/2)]||0))*pri;sc[l]=v;sum+=v;cnt++;if(v>best){best=v;bl=l}}
    if(bl<=lo||bl>=hi||best<=0)return null;
    const y0=sc[bl-1],y1=sc[bl],y2=sc[bl+1],dd=(y0-2*y1+y2);const off=dd?.5*(y0-y2)/dd:0;
    let P=(bl+Math.max(-.5,Math.min(.5,off)))/fps;const conf=best/(sum/cnt);
    if(hint){const q=P/hint;if(Math.abs(q-2)<.12||Math.abs(q-.5)<.06||Math.abs(q-1.5)<.08||Math.abs(q-2/3)<.05)P=hint}
    return{P,conf};
  }
  // best beat phase for period P over the last few seconds; returns absolute time of a beat
  phase(P,now){
    const N=this.env.length,T0=now-5;let best=-1,bp=0;const sg=.03;
    const steps=Math.max(8,Math.round(P/.01));
    for(let s=0;s<steps;s++){const ph=s*P/steps;let sc=0;
      for(let i=N-1;i>=0&&this.envT[i]>T0;i--){let d=((this.envT[i]-ph)%P+P)%P;if(d>P/2)d-=P;const age=now-this.envT[i];sc+=this.env[i]*this.env[i]*Math.exp(-d*d/(2*sg*sg))*Math.exp(-age/3)}
      if(sc>best){best=sc;bp=ph}}
    return bp;
  }
}
//</core>

const STYLES={
 rock:[{k:"x.......x.......",s:"........x.......",h:"x...x...x...x..."},
       {k:"x.......x.x.....",s:"....x.......x...",h:"X.x.X.x.X.x.X.x."},
       {k:"x.....x.x.x.....",s:"....X.......X..g",h:"XgxgXgxgXgxgXgxg"},
       {k:"x.x...x.x.x...x.",s:"....X.......X...",r:"X.x.X.x.X.x.X.x."}],
 pop:[{k:"x.......x.......",s:"....g.......g...",h:"x.x.x.x.x.x.x.x."},
      {k:"x.......x.......",s:"....x.......x...",h:"X.x.X.x.X.x.X.x."},
      {k:"x..x..x.x.......",s:"....X.......X...",h:"XgxgXgxgXgxgXgxg"},
      {k:"x..x..x.x..x....",s:"....X.......X...",h:"XgxgXgxgXgxgXgo."}],
 ballade:[{k:"x...............",s:"............g...",h:"x...x...x...x..."},
          {k:"x.......x.......",s:"........x.......",h:"x.x.x.x.x.x.x.x."},
          {k:"x.......x.x.....",s:"....x.......x...",h:"X.x.X.x.X.x.X.x."},
          {k:"x.....x.x.......",s:"....X.......X...",r:"X.x.X.x.X.x.X.x."}],
 funk:[{k:"x.........x.....",s:"....x.......x...",h:"xgxgxgxgxgxgxgxg"},
       {k:"x..x......x..x..",s:"....x..g.g..x..g",h:"XgxgXgxgXgxgXgxg"},
       {k:"x.xx......x..x..",s:"....X..g.g..X.gg",h:"XgxgXgxgXgxgXgxo"},
       {k:"x.xx..x...x..x..",s:"....X..g.g..X.gg",h:"XgxgXgxoXgxgXgxo"}]
};
const FILLS=[{s:"xgxx"},{k:"x...",s:"xx..",t1:"..x.",t2:"...x"},{k:"x.x.",t1:"xx..",t2:"..xx"},{s:"xx",t1:"..xx",t2:"....",k:"x..x"}];
const MIX={k:1,k2:1,s:.85,g:.55,h:.42,h2:.42,o:.38,r:.42,c:.5,t1:.8,t2:.85};
const VEL={X:1,x:.78,g:.32,o:.75};

const $=id=>document.getElementById(id);
// steady scheduler ticks, also when the tab is in the background (a worker timer is not throttled like setInterval)
const TIMERS=new Map(),FALL=new Map();let tid=0,tw=null;
function fallback(){const old=[...TIMERS];tw=null;TIMERS.clear();old.forEach(([id,f])=>FALL.set(id,setInterval(f,25)))}
try{tw=new Worker(URL.createObjectURL(new Blob(["const h=new Map();onmessage=e=>{const[d,id]=e.data;if(d)h.set(id,setInterval(()=>postMessage(id),25));else{clearInterval(h.get(id));h.delete(id)}}"],{type:'text/javascript'})));
  tw.onmessage=e=>{const f=TIMERS.get(e.data);f&&f()};tw.onerror=fallback}catch(e){tw=null}
function every(f){const id=++tid;if(tw){TIMERS.set(id,f);tw.postMessage([1,id]);setTimeout(()=>{if(TIMERS.has(id)&&!TIMERS.get(id).ran&&tw)fallback()},400);const g=()=>{g.ran=1;f()};TIMERS.set(id,g)}else FALL.set(id,setInterval(f,25));return id}
function never(id){if(id==null)return;if(TIMERS.has(id)){TIMERS.delete(id);tw&&tw.postMessage([0,id])}if(FALL.has(id)){clearInterval(FALL.get(id));FALL.delete(id)}}
const body=document.body;
const set={v:2,style:'auto',vol:.8,sens:.5,off:0,phones:false,lock:false,dyn:true};
try{const o=JSON.parse(localStorage.getItem('trommevenn')||'{}');if(o.v!==2)delete o.style;Object.assign(set,o,{v:2})}catch(e){}
const save=()=>{try{localStorage.setItem('trommevenn',JSON.stringify(set))}catch(e){}};

let ctx=null,master=null,kickBus=null,buf={},loading=null;
let det=null,node=null,srcNode=null,stream=null,fileBuf=null,fileName='',mode='mic';
let state='idle'; // idle | listen | analyse | play | wait
let grid=null; // {t0,P,n0}: beat n0 falls at time t0, period P
let meter={bpb:4,spb:4,name:'4/4'},meterKnown=false,pendMeter=null,meterVotes=0,barOffset=0;
let nb=0,ns=0,level=1,pendLevel=1,barNo=0,fillBar=-1,crashBar=-1,pat=null,feel='';
let firstOnset=null,lastOnsetT=-9,tempoHist=[],keyCand='',keyShown='',lastKeyT=0;
let hits=[],sched=null,wake=null,lastTempoT=0;
const NOTE=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B','H'];
const mod=(a,n)=>((a%n)+n)%n;

const HINTS={listen:'Spill noen takter. Appen finner tempo, taktart og toneart.',analyse:'Analyserer rytmen din. Trommene kommer inn på neste «en».',play:'Trommene følger deg. Trykk Create når du vil ha et fast trommespor å øve med.',wait:'Begynn på «en», så kommer trommene inn igjen. Eller trykk Create for å lage et fast øvespor.',practice:'Sporet går i loop: 4 takter vers, 4 takter refreng, med fills. Øv saktere med − og +.'};
function setState(s,txt){state=s;body.classList.toggle('on',s!=='idle');body.classList.toggle('listen',s==='listen'||s==='analyse'||s==='wait');body.classList.toggle('play',s==='play'||s==='practice');body.classList.toggle('prac',s==='practice');$('stxt').textContent=txt;$('go').setAttribute('aria-label',s==='idle'?'Start':'Stopp');if(HINTS[s])$('hint').textContent=HINTS[s];if(typeof updateAct==='function')updateAct()}
function showLevel(){[...$('lvl').children].forEach((el,i)=>el.classList.toggle('on',state==='play'&&i<=level))}
function showInfo(){$('bpm').textContent=grid?Math.round(60/grid.P):'–';$('meter').textContent=meterKnown?meter.name:'–';$('key').textContent=keyShown||'–'}

async function initAudio(){
  if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    master=ctx.createGain();master.gain.value=set.vol;
    const comp=ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.ratio.value=4;comp.attack.value=.003;comp.release.value=.15;
    master.connect(comp).connect(ctx.destination);
    kickBus=ctx.createBiquadFilter();kickBus.type='lowshelf';kickBus.frequency.value=90;kickBus.gain.value=5;kickBus.connect(master)}
  if(ctx.state!=='running')await ctx.resume();
  if(!loading)loading=Promise.all(Object.entries(window.SAMPLES).map(async([k,b64])=>{
    const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
    buf[k]=await new Promise((res,rej)=>ctx.decodeAudioData(u.buffer,res,rej))}));
  await loading;
}

function hit(name,t,v){
  const b=buf[name];if(!b||!ctx||v<=0)return;
  const s=ctx.createBufferSource();s.buffer=b;const g=ctx.createGain();
  g.gain.value=Math.max(0,Math.min(1.2,v*(MIX[name]||.6)*(0.92+Math.random()*.16)));
  s.connect(g).connect(name==='k'||name==='k2'?kickBus:master);
  s.start(Math.max(ctx.currentTime,t+(Math.random()-.5)*.004));
  if(name==='k'||name==='k2'||name==='s')hits.push(t);
}

async function attachInput(source){
  det=new Detector(ctx.sampleRate);det.sens=set.sens;det.onOnset=onOnset;
  let ok=false;
  try{
    const code=`class C extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(512);this.n=0;this.t=0}process(i){const x=i[0]&&i[0][0];if(x){if(this.n===0)this.t=currentTime;this.b.set(x,this.n);this.n+=x.length;if(this.n>=512){this.port.postMessage({x:this.b.slice(0,this.n),t:this.t});this.n=0}}return true}}registerProcessor('tv-tap',C)`;
    const urls=[URL.createObjectURL(new Blob([code],{type:'application/javascript'})),'data:application/javascript;charset=utf-8,'+encodeURIComponent(code)];
    for(const u of urls){try{await ctx.audioWorklet.addModule(u);ok=true;break}catch(e){}}
    if(!ok)throw 0;
    node=new AudioWorkletNode(ctx,'tv-tap',{numberOfOutputs:0});
    node.port.onmessage=e=>{if(det)det.feed(e.data.x,e.data.t)};
  }catch(e){ok=false}
  if(!ok){const B=1024;node=ctx.createScriptProcessor(B,1,1);node.onaudioprocess=e=>det&&det.feed(e.inputBuffer.getChannelData(0),e.playbackTime-2*B/ctx.sampleRate);
    const z=ctx.createGain();z.gain.value=0;node.connect(z).connect(ctx.destination)}
  source.connect(node);
}

async function start(){
  $('err').classList.remove('show');
  try{await initAudio()}catch(e){showErr('Lyden kunne ikke starte. Prøv å laste siden på nytt.');return}
  resetMusic();
  if(mode==='file'&&fileBuf){
    srcNode=ctx.createBufferSource();srcNode.buffer=fileBuf;
    const g=ctx.createGain();g.gain.value=.9;srcNode.connect(g).connect(ctx.destination);
    await attachInput(srcNode);srcNode.onended=()=>{if(state!=='idle')stop()};srcNode.start();
    setState('listen','Lytter til «'+fileName+'»');
  }else{
    try{
      if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw new Error('nomic');
      stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:!set.phones,noiseSuppression:false,autoGainControl:false}});
    }catch(e){
      showErr(e&&e.name==='NotAllowedError'&&window.top===window?'Du må gi siden lov til å bruke mikrofonen. Trykk på lås-ikonet ved adressen og tillat mikrofon, eller test med et lydopptak.':'Mikrofonen er stengt her. Inne i Claude får ikke siden bruke mikrofonen. Åpne filen trommevenn.html i Chrome for å spille live, eller test nå med et opptak av gitaren din.');
      return}
    srcNode=ctx.createMediaStreamSource(stream);await attachInput(srcNode);
    setState('listen','Lytter … spill noen takter');
  }
  try{wake=await navigator.wakeLock.request('screen')}catch(e){}
  sched=every(tick);requestAnimationFrame(draw);
}
function stop(){
  never(sched);sched=null;
  try{srcNode&&srcNode.disconnect();if(srcNode&&srcNode.stop)srcNode.stop()}catch(e){}
  try{node&&node.disconnect()}catch(e){}
  if(stream)stream.getTracks().forEach(t=>t.stop());
  stream=null;srcNode=null;node=null;
  try{wake&&wake.release()}catch(e){}wake=null;
  mode='mic';setState('idle','Klar når du er');showLevel();
  $('hint').textContent='Trykk på knappen og spill. Appen lytter, finner tempo, taktart og toneart, og lager trommer som passer.';
}
function resetMusic(){grid=null;meter={bpb:4,spb:4,name:'4/4'};meterKnown=false;pendMeter=null;meterVotes=0;barOffset=0;level=set.dyn?1:2;pendLevel=level;barNo=0;fillBar=-1;crashBar=-1;pat=null;feel='';
  firstOnset=null;lastOnsetT=-9;tempoHist=[];keyCand='';keyShown='';lastKeyT=0;hits=[];lastTempoT=0;showInfo()}
function showErr(t){$('errtxt').textContent=t;$('err').classList.add('show');setState('idle','Klar når du er')}

function latency(){return (mode==='mic'?(ctx.outputLatency||0)+(ctx.baseLatency||0)+.012:0)-set.off/1000}
function time(b,s){return grid.t0+(b-grid.n0)*grid.P+s*grid.P/meter.spb}

function onOnset(o){
  if(state==='idle')return;
  const silent=o.t-lastOnsetT>Math.max(2.2,grid?grid.P*5:2.2);
  lastOnsetT=o.t;
  if(firstOnset===null||silent&&!grid)firstOnset=o.t;
  if(state==='wait'&&grid&&o.v>det.globalMean*.8){ // player came back: this onset is "one"
    const B=nb+2*meter.bpb;grid={t0:o.t,P:grid.P,n0:B};barOffset=mod(B,meter.bpb);pendMeter=null;
    nb=B;ns=1;while(time(nb,ns)<ctx.currentTime+.02){if(++ns>=meter.spb){ns=0;nb++}}
    setState('play','Lytter og spiller med');
  }
}

function updateTempo(now){
  const est=det.tempo(now,grid&&grid.P);if(!est)return;
  const recent=det.onsets.filter(o=>o.t>now-6).length;
  if(!grid){
    tempoHist.push(est.P);if(tempoHist.length>6)tempoHist.shift();
    if(recent<6||est.conf<1.6||tempoHist.length<3)return;
    const sorted=[...tempoHist].sort((a,b)=>a-b),med=sorted[1+(sorted.length>3)];
    if(Math.abs(est.P-med)/med>.06)return;
    const P=med,ph=det.phase(P,now);
    const k0=Math.round(((firstOnset??now)-ph)/P);
    grid={t0:ph+k0*P,P,n0:0};barOffset=0;
    setState('analyse','Analyserer …');showInfo();return;
  }
  if(state!=='play'&&state!=='analyse')return;
  const k=Math.floor((now-grid.t0)/grid.P);grid.t0+=k*grid.P;grid.n0+=k;
  if(!set.lock&&est.conf>1.3&&Math.abs(est.P-grid.P)/grid.P<.12)grid.P+=.12*(est.P-grid.P);
  const ph=det.phase(grid.P,now);let e=mod(ph-grid.t0,grid.P);if(e>grid.P/2)e-=grid.P;
  if(Math.abs(e)<grid.P*.3)grid.t0+=(set.lock?.15:.25)*e;
  showInfo();
}

// --- analysis of what the player does, relative to the beat grid ---
function beatsInHistory(now){
  const P=grid.P,out=[];const bNow=Math.floor((now-grid.t0)/P)+grid.n0;
  for(let b=bNow-1;b>=bNow-20;b--){const bt=grid.t0+(b-grid.n0)*P;if(bt+P>now-.03)continue;if(bt<now-10||(firstOnset!==null&&bt<firstOnset-.15))break;out.unshift({b,bt})}
  return out;
}
function analyzeMeter(now){
  const beats=beatsInHistory(now);if(beats.length<6)return null;
  const P=grid.P,cf=det.cf,ons=det.onsets;
  let st=0,tr=0,tot=0;
  const F=beats.map(({b,bt})=>{
    let a=0,h=0;const c=new Float32Array(12);let n=0;
    for(const o of ons){const x=(o.t-bt)/P;if(x<-.08||x>=.92)continue;if(x<.08){a+=o.v}else{
      tot+=o.v;if(Math.abs(x-.5)<.06){st+=o.v;h+=o.v}else if(Math.abs(x-.25)<.05||Math.abs(x-.75)<.05)st+=.5*o.v;else if(Math.abs(x-1/3)<.05||Math.abs(x-2/3)<.05)tr+=o.v}}
    for(const f of cf)if(f.t>=bt&&f.t<bt+P){for(let i=0;i<12;i++)c[i]+=f.c[i];n++}
    return{b,a,h,c,n}});
  const nov=F.map((f,i)=>{if(!i||!f.n||!F[i-1].n)return 0;const p=F[i-1].c;let d=0,x=0,y=0;for(let j=0;j<12;j++){d+=f.c[j]*p[j];x+=f.c[j]**2;y+=p[j]**2}return 1-d/Math.sqrt(x*y+1e-12)});
  const mA=F.reduce((s,f)=>s+f.a,0)/F.length+1e-9,mN=nov.reduce((s,v)=>s+v,0)/nov.length+1e-9;
  const val=F.map((f,i)=>f.a/mA+(mN>.02?nov[i]/mN:0));
  const res={};
  for(const g of [2,3,4]){let best=-9,bp=0;for(let p=0;p<g;p++){let on=0,no=0,off=0,nf=0;
      F.forEach((f,i)=>{if(mod(f.b-p,g)===0){on+=val[i];no++}else{off+=val[i];nf++}});
      const c=no&&nf?on/no-off/nf:0;if(c>best){best=c;bp=p}}res[g]={c:best,p:bp}}
  const trip=tr>1.4*st&&tr>.15*tot;
  let g=res[3].c>1.2*Math.max(res[2].c,res[4].c)&&res[3].c>.3?3:4;
  let out;
  if(trip&&g===3)out={bpb:3,spb:3,name:'9/8'};
  else if(trip)out=res[4].c>1.1*res[2].c?{bpb:4,spb:3,name:'12/8'}:{bpb:2,spb:3,name:'6/8'};
  else if(g===3){
    // 3 beats with a strong off-beat in the middle of beat 2 = 6/8 heard at the quarter-note pulse
    const p=res[3].p,m=(k,f)=>{const v=F.filter(x=>mod(x.b-p,3)===k).map(f);return v.reduce((s,y)=>s+y,0)/(v.length||1)};
    const mid=m(1,x=>x.h),on12=(m(1,x=>x.a)+m(2,x=>x.a))/2,hOther=(m(0,x=>x.h)+m(2,x=>x.h))/2;
    out=mid>.7*on12&&mid>1.25*hOther+1e-9?{bpb:2,spb:3,name:'6/8',rescale:1.5}:{bpb:3,spb:4,name:'3/4'};
  }else out={bpb:4,spb:4,name:'4/4'};
  const r=out.rescale||out.bpb===3?res[3]:out.bpb===2?res[2]:(res[4].c>=res[2].c*.8?res[4]:{c:res[2].c,p:res[2].p});
  out.offset=r.p;out.conf=r.c;out.cyc=out.rescale?3:out.bpb;return out;
}
function applyMeter(r,b){ // b = a beat index that is "one" in the new metre (in the current grid)
  if(r.rescale){grid={t0:time(b,0),P:grid.P*r.rescale,n0:b}}
  meter={bpb:r.bpb,spb:r.spb,name:r.name};barOffset=mod(b,meter.bpb);meterKnown=true;pendMeter=null;pat=null;showInfo();
}
function profile(now){
  const {bpb,spb}=meter,L=bpb*spb,pr=new Float32Array(L);let sub16=0,sub8=0;
  for(const o of det.onsets){if(o.t<now-10)continue;const x=(o.t-grid.t0)/grid.P*spb,q=Math.round(x);if(Math.abs(x-q)>.35)continue;
    const b=Math.floor(q/spb)+grid.n0,slot=mod(q,spb),pos=mod(b-barOffset,bpb)*spb+slot,w=o.v*Math.exp(-(now-o.t)/6);pr[pos]+=w;
    if(spb===4){if(slot%2)sub16+=w;else if(slot===2)sub8+=w}}
  const mx=Math.max(...pr)||1;return{pr:pr.map(v=>v/mx),busy:sub16>.6*(sub8+1e-9)&&sub16>.15*pr.reduce((a,b)=>a+b,0)*mx/mx};
}

// --- drum track built from the analysis ---
function fromPreset(p){const o={};const L=16;['k','s','g','h','o','r'].forEach(i=>o[i]=new Float32Array(L));
  for(const [inst,row] of Object.entries(p))for(let i=0;i<L;i++){const ch=row[i];if(ch==='.')continue;
    if(inst==='s'&&ch==='g')o.g[i]=.9;else if(inst==='h'&&ch==='o')o.o[i]=VEL.o;else o[inst][i]=VEL[ch]||.8}
  return o}
function makePattern(now,lv=level,prf=null,style=set.style){
  if(style!=='auto'&&meter.name==='4/4'){feel=style;return fromPreset(STYLES[style][lv])}
  const {bpb,spb}=meter,L=bpb*spb,{pr,busy}=prf||profile(now);
  const o={};['k','s','g','h','o','r'].forEach(i=>o[i]=new Float32Array(L));
  const at=(beat,sub=0)=>beat*spb+sub;
  // snare backbeat by metre
  const back=meter.name==='4/4'?(lv===0?[2]:[1,3]):meter.name==='3/4'?[1,2]:meter.name==='6/8'?[1]:meter.name==='12/8'?[1,3]:[1,2];
  back.forEach(b=>{if(meter.name==='3/4'||meter.name==='9/8')o.s[at(b)]=lv===0?0:.55+.1*lv;else o.s[at(b)]=lv===0?0:1});
  if(lv===0)back.forEach(b=>o.g[at(b)]=.9);
  // kick: the one, plus the strongest places you accent yourself
  o.k[0]=1;if(meter.name==='4/4'&&lv>=1)o.k[at(2)]=.85;if(meter.name==='12/8'&&lv>=1)o.k[at(2)]=.85;
  const taken=new Set(back.map(b=>at(b)));
  const cand=[...pr].map((v,i)=>({v,i})).filter(c=>c.i>0&&!taken.has(c.i)&&!o.k[c.i]&&c.v>.45&&!(spb===4&&c.i%2&&lv<3)).sort((a,b)=>b.v-a.v);
  cand.slice(0,[0,1,2,3][lv]).forEach(c=>o.k[c.i]=.7+.2*c.v);
  // cymbal: subdivision follows your strumming
  const cym=lv===3&&spb===4?o.r:o.h;
  for(let i=0;i<L;i++){const onBeat=i%spb===0;
    if(lv===0){if(onBeat)cym[i]=.7}
    else if(spb===3)cym[i]=onBeat?1:.55;
    else if(lv>=2&&busy)cym[i]=onBeat?1:i%2?.4:.75;
    else if(i%2===0)cym[i]=onBeat?1:.7}
  if(lv>=2&&spb===4){o.o[L-2]=VEL.o;o.h[L-2]=0;o.r[L-2]=o.r[L-2]}
  // ghost notes where you play busy off-beats
  if(lv>=2&&spb===4)[...pr].map((v,i)=>({v,i})).filter(c=>c.i%2&&c.v>.35&&!o.k[c.i]).sort((a,b)=>b.v-a.v).slice(0,2).forEach(c=>o.g[c.i]=.8);
  feel=busy?'16-deler':spb===3?'triol':'8-deler';
  return o;
}
const FILLS3=[{s:"xgx"},{k:"x..",s:"x..",t1:".x.",t2:"..x"},{k:"x..",t1:"xx.",t2:"..x"},{k:"x.x",t1:"xx.",t2:"xxx"}];
function fillFor(){const lv=Math.min(3,Math.max(level,pendLevel));return meter.spb===3?FILLS3[lv]:FILLS[lv]}

function decideBar(now){
  if(set.dyn){
    const loud=det.loud();const dens=Math.max(0,Math.min(1,(det.onsets.filter(o=>o.t>now-grid.P*8).length/8-1)/2.5));
    const x=.6*loud+.4*dens;const th=[.28,.52,.76];
    let t=0;while(t<3&&x>th[t]+(t>=level?.04:-.04))t++;
    pendLevel=t;
  }else pendLevel=2;
  const rising=pendLevel>level;
  if((rising||(barNo%8===7&&pendLevel>=1))&&fillBar!==barNo)fillBar=barNo;
  if(rising&&pendLevel>=2)crashBar=barNo+1;
}

function barStart(t,now){
  barNo++;
  const afterFill=fillBar===barNo-1;
  if(afterFill||pendLevel<level)level=pendLevel;
  if(barNo===crashBar||(afterFill&&level>=2))hit('c',t,.9);
  if(!set.lock&&!pendMeter){const r=analyzeMeter(now);if(r&&r.conf>.35&&(r.name!==meter.name||r.rescale||mod(r.offset-barOffset,r.bpb)!==0)){if(++meterVotes>=2){pendMeter=r;meterVotes=0}}else meterVotes=0}
  pat=makePattern(now);showLevel();if(barNo===2)updateAct();
}

function playTick(b,s,t,now){
  const bb=mod(b-barOffset,meter.bpb);
  if(s===0&&bb===0)barStart(t,now);
  if(!pat)pat=makePattern(now);
  if(s===0&&bb===Math.floor(meter.bpb/2))decideBar(now);
  const pos=bb*meter.spb+s,loud=set.dyn?.62+.45*det.loud():.9;
  if(fillBar===barNo&&bb===meter.bpb-1){const f=fillFor();for(const i of ['k','s','t1','t2']){const ch=f[i]&&f[i][s];if(ch&&ch!=='.')hit(i==='s'&&ch==='g'?'g':i,t,(VEL[ch]||.8)*loud)}return}
  for(const i of ['k','s','g','h','o','r']){const v=pat[i][pos];if(!v)continue;
    const name=i==='h'?(s%2?'h2':'h'):i==='k'?(s===0?'k':'k2'):i;hit(name,t,v*loud)}
  if(hits.length>64)hits.splice(0,hits.length-64);
}

function tick(){
  if(!det)return;const now=ctx.currentTime;
  if(now-lastTempoT>.25){lastTempoT=now;updateTempo(now)}
  if(now-lastKeyT>1){lastKeyT=now;const k=det.key();if(k&&k.margin>.03){const n=NOTE[k.tonic]+(k.minor?'-moll':'-dur');if(n===keyCand&&n!==keyShown){keyShown=n;showInfo()}keyCand=n}}
  if(state==='analyse'){
    const r=analyzeMeter(now),since=grid?(now-grid.t0)/grid.P:0;
    if((!r||r.conf<.4)&&since<14)return;
    const rr=r||{bpb:4,spb:4,name:'4/4',offset:0,cyc:4};
    let b=Math.floor((now-grid.t0)/grid.P)+grid.n0+1;while(time(b,0)-latency()<now+.06||mod(b-rr.offset,rr.cyc)!==0)b++;
    applyMeter(rr,b);
    nb=b;ns=0;barNo=0;
    setState('play','Lytter og spiller med');return;
  }
  if(state==='play'){
    if(now-lastOnsetT>Math.max(2.2,grid.P*5)&&det.rmsDb<det.floorDb+10){setState('wait','Venter på deg …');showLevel();return}
    const lat=latency();
    for(let guard=0;guard<64;guard++){
      if(ns===0&&pendMeter&&mod(nb-pendMeter.offset,pendMeter.cyc)===0)applyMeter(pendMeter,nb);
      const t=time(nb,ns)-lat;if(t>=now+.12)break;
      if(t>=now-.01)playTick(nb,ns,t,now);
      if(++ns>=meter.spb){ns=0;nb++}
    }
  }
}

// --- fixed practice track ("Create") ---
let track=null,prac=null;
try{track=JSON.parse(localStorage.getItem('trommevenn-track')||'null')}catch(e){}
const saveTrack=()=>{try{localStorage.setItem('trommevenn-track',JSON.stringify(track))}catch(e){}};
const toArr=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Array.from(v,x=>+x.toFixed(3))]));
function canCreate(){return(state==='play'||state==='wait')&&grid&&meterKnown&&barNo>=2}
function updateAct(){const a=$('act');
  if(canCreate()){a.hidden=false;a.textContent='Create';a.dataset.do='create'}
  else if(state==='idle'&&track){a.hidden=false;a.textContent='Spill øvesporet · '+(track.prBpm||track.bpm)+' BPM · '+track.meter.name;a.dataset.do='play'}
  else a.hidden=true}
function stopInput(){
  never(sched);sched=null;
  try{srcNode&&srcNode.disconnect();if(srcNode&&srcNode.stop){srcNode.onended=null;srcNode.stop()}}catch(e){}
  try{node&&node.disconnect()}catch(e){}
  if(stream)stream.getTracks().forEach(t=>t.stop());
  stream=null;srcNode=null;node=null;
}
function createTrack(){
  if(!canCreate())return;
  const now=ctx.currentTime,pr=profile(now),lv=Math.max(1,Math.min(2,level)),lvB=Math.min(3,lv+1);
  const A=makePattern(now,lv,pr),fA=feel,B=makePattern(now,lvB,pr);
  track={v:1,bpm:Math.round(60/grid.P),meter:{...meter},key:keyShown,feel:fA,style:set.style,A:toArr(A),B:toArr(B),lvA:lv,lvB,made:Date.now()};
  track.prBpm=track.bpm;saveTrack();
  stopInput();det=null;startPractice();
}
async function startPractice(){
  if(!track)return;
  try{await initAudio()}catch(e){showErr('Lyden kunne ikke starte. Prøv å laste siden på nytt.');return}
  const m=track.meter,P=60/(track.prBpm||track.bpm);
  prac={t0:ctx.currentTime+.2+m.bpb*m.spb*P/m.spb,P,step:-m.bpb*m.spb,beats:[]};
  meter={...m};meterKnown=true;keyShown=track.key||'';grid=null;hits=[];
  setState('practice','Øvespor · teller inn …');showInfo();$('bpm').textContent=track.prBpm||track.bpm;
  $('lvl').innerHTML='<i></i>'.repeat(m.bpb);
  try{wake=wake||await navigator.wakeLock.request('screen')}catch(e){}
  sched=every(pracTick);requestAnimationFrame(draw);updateAct();
}
function pracTime(n){return prac.t0+n*prac.P/meter.spb}
function pracTick(){
  const now=ctx.currentTime;
  for(let g=0;g<64;g++){const t=pracTime(prac.step);if(t>=now+.12)break;if(t>=now-.01)pracStep(prac.step,t);prac.step++}
}
function pracStep(n,t){
  const {bpb,spb}=meter,L=bpb*spb,bar=Math.floor(n/L),pos=mod(n,L),bb=Math.floor(pos/spb),s=pos%spb;
  if(s===0){prac.beats.push({t,bb,bar});if(prac.beats.length>16)prac.beats.shift()}
  if(bar<0){if(s===0)hit('g',t,bb===0?1.9:1.4);return}
  if(n===0)setTimeout(()=>{if(state==='practice')$('stxt').textContent='Øvespor · '+meter.name+(keyShown?' · '+keyShown:'')},Math.max(0,(t-ctx.currentTime)*1000));
  const pb=mod(bar,8),chorus=pb>=4,pat=chorus?track.B:track.A,v=chorus?1:.88;
  if(s===0&&bb===0&&(pb===0||pb===4))hit('c',t,pb===0?.9:.75);
  if(bb===bpb-1&&(pb===3||pb===7)){
    const lv=pb===7?Math.min(3,track.lvB):Math.max(1,track.lvA-1),f=spb===3?FILLS3[lv]:FILLS[lv];
    for(const i of ['k','s','t1','t2']){const ch=f[i]&&f[i][s];if(ch&&ch!=='.')hit(i==='s'&&ch==='g'?'g':i,t,(VEL[ch]||.8)*v)}return}
  for(const i of ['k','s','g','h','o','r']){const x=pat[i]&&pat[i][pos];if(!x)continue;
    hit(i==='h'?(s%2?'h2':'h'):i==='k'?(s===0?'k':'k2'):i,t,x*v)}
  if(hits.length>64)hits.splice(0,hits.length-64);
}
function setPracBpm(d){
  if(!track)return;const nb=Math.max(40,Math.min(220,(track.prBpm||track.bpm)+d));track.prBpm=nb;saveTrack();
  $('bpm').textContent=nb;updateAct();if(!prac)return;
  const t=pracTime(prac.step);prac.P=60/nb;prac.t0=t-prac.step*prac.P/meter.spb;
}
function stopPractice(){never(sched);sched=null;prac=null;try{wake&&wake.release()}catch(e){}wake=null;
  $('lvl').innerHTML='<i></i><i></i><i></i><i></i>';mode='mic';setState('idle','Klar når du er');showLevel();resetMusic();
  $('hint').textContent='Trykk på den store knappen for å analysere på nytt, eller spill øvesporet ditt.';updateAct()}

// --- drum box ("Trommeboks") with song structure ---
Object.assign(MIX,{caj1:.75,caj2:1,caj3:.4,cgo:.6,cgm:.55,tum:.75,bgh:.5,bgl:.5,clp:.6,clp2:.6,tmb:.42,clv:.5,shk:.32,shk2:.32,wb1:.75,wb2:.55});
const METERS={'4/4':{bpb:4,spb:4,name:'4/4'},'3/4':{bpb:3,spb:4,name:'3/4'},'6/8':{bpb:2,spb:3,name:'6/8'},'12/8':{bpb:4,spb:3,name:'12/8'}};
const INST=[['drums','Trommer'],['cajon','Cajon'],['conga','Conga'],['bongo','Bongo og klapp'],['tamb','Tamburin og claves'],['shaker','Shaker'],['metro','Metronom']];
const PARTNAMES=['Intro','Vers','Pre-refreng','Refreng','Bro','Solo','Outro'];
const box={bpm:100,meter:'4/4',style:'rock',inst:{drums:true},count:true,rep:'song',sel:0,
  parts:[{name:'Intro',bars:2,v:1,fill:true},{name:'Vers',bars:8,v:2,fill:true},{name:'Refreng',bars:8,v:3,fill:true},{name:'Outro',bars:2,v:2,fill:false}]};
try{const o=JSON.parse(localStorage.getItem('trommevenn-box')||'null');if(o&&Array.isArray(o.parts))Object.assign(box,o)}catch(e){}
const saveBox=()=>{try{localStorage.setItem('trommevenn-box',JSON.stringify(box))}catch(e){}};
let bx=null,bxSched=null,bxCache={},taps=[];

const backs=n=>({'4/4':[1,3],'3/4':[1,2],'6/8':[1],'12/8':[1,3]})[n];
function percPattern(m,lv,which){
  const {bpb,spb,name}=m,L=bpb*spb,o={},put=(k,i,v)=>{(o[k]=o[k]||new Float32Array(L))[i]=Math.max(o[k][i]||0,v)};
  const bk=backs(name),half=spb===4?2:spb-1;
  for(let b=0;b<bpb;b++){const p=b*spb,isBack=bk.includes(b);
    if(which==='cajon'){
      if(b===0||(lv>=1&&(name==='4/4'||name==='12/8')&&b===2))put('caj2',p,1);
      if(isBack)put('caj1',p,lv===0?.6:.95);
      if(lv>=1)put('caj3',p+half,.6);if(lv>=2&&name==='4/4'&&b===1)put('caj2',p+half,.7);
      if(lv>=3)for(let s=1;s<spb;s++)if(s!==half)put('caj3',p+s,.4)}
    if(which==='conga'){
      if(isBack||lv>=2)put('cgo',p+half,isBack?.9:.7);
      if(lv>=1&&isBack)put('cgm',p,.8);
      if(lv>=2&&b===bpb-1)put('tum',p+(spb-1),.85);
      if(lv>=3&&!isBack)put('cgm',p,.5)}
    if(which==='bongo'){
      put('bgh',p,b===0?.9:.7);if(lv>=1)put('bgl',p+half,.6);
      if(lv>=2)for(let s=1;s<spb;s++)if(s!==half)put('bgh',p+s,.35);
      if(lv>=1&&isBack)put(b%2?'clp':'clp2',p,.9)}
    if(which==='tamb'){
      if(lv===0){if(isBack)put('tmb',p,.8)}
      else{put('tmb',p,isBack?1:.6);put('tmb',p+half,.5);if(lv>=3&&spb===4){put('tmb',p+1,.3);put('tmb',p+3,.3)}}}
    if(which==='shaker'){
      for(let s=0;s<spb;s++){if(spb===4&&lv===0&&s%2)continue;put(s%2||spb===3&&s?'shk2':'shk',p+s,s===half?.9:s===0?.6:.45)}}
    if(which==='metro')put(b===0?'wb1':'wb2',p,b===0?1:.75);
  }
  if(which==='tamb'&&lv>=2){const cl={'4/4':[0,3,6,10,12],'3/4':[0,3,6,8],'6/8':[0,2,3,5],'12/8':[0,2,4,5,7,9,11]}[name];cl.forEach(i=>put('clv',i,.8))}
  return o;
}
function barPatterns(lv){
  const m=METERS[box.meter],key=box.meter+box.style+lv+JSON.stringify(box.inst);
  if(bxCache[key])return bxCache[key];
  const L=m.bpb*m.spb,out={drums:null,perc:[]};
  if(box.inst.drums){const save=meter;meter={...m};out.drums=makePattern(0,lv,{pr:new Float32Array(L),busy:lv>=2&&box.style==='funk'},box.style);meter=save}
  for(const [k] of INST)if(k!=='drums'&&box.inst[k])out.perc.push(percPattern(m,lv,k));
  return bxCache[key]=out;
}
function fillMap(){
  if(box.inst.drums)return{k:'k',s:'s',t1:'t1',t2:'t2'};
  if(box.inst.cajon)return{k:'caj2',s:'caj1',t1:'caj3',t2:'caj2'};
  if(box.inst.conga||box.inst.bongo)return{k:'tum',s:'cgo',t1:'bgh',t2:'bgl'};
  return null;
}
function totalBars(){return box.parts.reduce((s,p)=>s+p.bars,0)}

// playback
function bxTime(n){return bx.t0+n*bx.P/bx.m.spb}
async function boxPlay(){
  if(!box.parts.length)return;
  try{await initAudio()}catch(e){return}
  const m=METERS[box.meter],P=60/box.bpm,L=m.bpb*m.spb,ci=box.count?L:0;
  bx={m,P,t0:ctx.currentTime+.15+ci*P/m.spb,step:-ci,pi:Math.min(box.sel,box.parts.length-1),bi:0,beats:[],end:-1};
  hits=[];body.classList.add('bxon');renderParts();
  try{wake=wake||await navigator.wakeLock.request('screen')}catch(e){}
  bxSched=every(boxTick);requestAnimationFrame(boxDraw);
}
function boxStop(){never(bxSched);bxSched=null;bx=null;body.classList.remove('bxon');try{wake&&wake.release()}catch(e){}wake=null;
  $('bxpart').textContent=box.parts[box.sel]?box.parts[box.sel].name:'–';$('bxbar').textContent=songInfo();renderParts();boxDots(-1)}
function boxTick(){
  if(!bx)return;const now=ctx.currentTime;
  if(bx.end>0&&now>bx.end){boxStop();return}
  for(let g=0;g<64;g++){const t=bxTime(bx.step);if(t>=now+.12)break;if(bx.end<0)boxStep(bx.step,t,now);bx.step++;if(!bx)return}
}
function boxStep(n,t,now){
  const {bpb,spb}=bx.m,L=bpb*spb,pos=mod(n,L),bb=Math.floor(pos/spb),s=pos%spb;
  if(n<0){if(s===0){hit(bb===0?'wb1':'wb2',t,1);bx.beats.push({t,bb,label:'Teller inn',bar:''})}return}
  if(pos===0&&n>0){ // advance to next bar
    bx.bi++;const part=box.parts[bx.pi];
    if(!part||bx.bi>=part.bars){bx.bi=0;
      if(box.rep==='part'){}else{bx.pi++;if(bx.pi>=box.parts.length){if(box.rep==='song')bx.pi=0;else{hit('c',t,1);hit('k',t,1);bx.end=t+1.5;return}}}}}
  const part=box.parts[bx.pi];if(!part)return;
  const lv=part.v-1,pats=barPatterns(lv),lastBar=bx.bi===part.bars-1,v=.8+.07*lv;
  if(s===0){bx.beats.push({t,bb,label:part.name,bar:'Takt '+(bx.bi+1)+' av '+part.bars,pi:bx.pi});if(bx.beats.length>16)bx.beats.shift()}
  if(pos===0&&bx.bi===0&&(lv>=1||part.name==='Refreng')&&(box.inst.drums))hit('c',t,lv>=2?.9:.6);
  if(lastBar&&part.fill&&bb===bpb-1){const fm=fillMap();if(fm){const f=(spb===3?FILLS3:FILLS)[Math.max(1,lv)];
    for(const i of ['k','s','t1','t2']){const ch=f[i]&&f[i][s];if(ch&&ch!=='.')hit(i==='s'&&ch==='g'?'g':fm[i],t,(VEL[ch]||.8)*v)}
    for(const p of pats.perc)for(const k in p)if(k==='shk'||k==='shk2'||k==='wb1'||k==='wb2'||k==='tmb')p[k][pos]&&hit(k,t,p[k][pos]*v);
    return}}
  if(pats.drums)for(const i of ['k','s','g','h','o','r']){const x=pats.drums[i][pos];if(x)hit(i==='h'?(s%2?'h2':'h'):i==='k'?(s===0?'k':'k2'):i,t,x*v)}
  for(const p of pats.perc)for(const k in p){const x=p[k][pos];if(x)hit(k,t,x*v)}
  if(hits.length>64)hits.splice(0,hits.length-64);
}
function boxDots(i){[...$('bxdots').children].forEach((el,j)=>el.classList.toggle('on',j===i))}
let lastLabel='';
function boxDraw(){
  if(!bx)return;const now=ctx.currentTime;let cur=null;for(const b of bx.beats)if(b.t<=now)cur=b;
  if(cur){boxDots(cur.bb);$('bxpart').textContent=cur.label;$('bxbar').textContent=cur.bar;
    if(cur.pi!==undefined&&cur.pi!==lastLabel){lastLabel=cur.pi;document.querySelectorAll('.part').forEach((el,i)=>el.classList.toggle('now',i===cur.pi))}}
  requestAnimationFrame(boxDraw);
}
function setBoxBpm(v){box.bpm=Math.max(40,Math.min(240,Math.round(v)));$('bbpm').textContent=box.bpm;saveBox();$('bxbar').textContent=bx?$('bxbar').textContent:songInfo();
  if(bx){const t=bxTime(bx.step);bx.P=60/box.bpm;bx.t0=t-bx.step*bx.P/bx.m.spb}}
function songInfo(){const m=METERS[box.meter],sec=Math.round(totalBars()*m.bpb*60/box.bpm*(m.spb===3?1:1));return'Sangen: '+totalBars()+' takter · '+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')}

// ui
function renderBox(){
  $('bbpm').textContent=box.bpm;
  $('bmeter').innerHTML=Object.keys(METERS).map(k=>`<label><input type="radio" name="bm" value="${k}"${k===box.meter?' checked':''}>${k}</label>`).join('');
  $('bstyle').innerHTML=['rock','pop','ballade','funk'].map(k=>`<label><input type="radio" name="bs" value="${k}"${k===box.style?' checked':''}>${k[0].toUpperCase()+k.slice(1)}</label>`).join('');
  $('bstylerow').hidden=box.meter!=='4/4';
  $('binst').innerHTML=INST.map(([k,n])=>`<label><input type="checkbox" value="${k}"${box.inst[k]?' checked':''}>${n}</label>`).join('');
  $('brep').innerHTML=[['off','Av'],['part','Delen'],['song','Sangen']].map(([k,n])=>`<label><input type="radio" name="br" value="${k}"${k===box.rep?' checked':''}>${n}</label>`).join('');
  $('bcount').checked=box.count;$('bvol').value=set.vol;
  $('bxdots').innerHTML='<i></i>'.repeat(METERS[box.meter].bpb);
  $('fromtrack').hidden=!track;
  renderParts();if(!bx){$('bxpart').textContent=box.parts[box.sel]?box.parts[box.sel].name:'–';$('bxbar').textContent=songInfo()}
}
function renderParts(){
  $('parts').innerHTML=box.parts.map((p,i)=>`<div class="part${i===box.sel?' sel':''}" data-i="${i}">
    <div class="pl"><button class="pnum" data-a="sel" aria-label="Start fra denne delen">${i+1}</button>
      <select data-a="name" aria-label="Del">${PARTNAMES.map(n=>`<option${n===p.name?' selected':''}>${n}</option>`).join('')}</select>
      <span class="stp"><button data-a="less" aria-label="Færre takter">−</button><span>${p.bars} takter</span><button data-a="more" aria-label="Flere takter">+</button></span></div>
    <div class="pl"><span class="vs" role="group" aria-label="Variasjon">${[1,2,3,4].map(v=>`<button data-a="v" data-v="${v}" class="${v===p.v?'on':''}" aria-label="Variasjon ${v}">${v}</button>`).join('')}</span>
      <label class="fl"><input type="checkbox" data-a="fill"${p.fill?' checked':''}>Fill</label>
      <button class="ic" data-a="up" aria-label="Flytt opp"${i?'':' disabled'}>↑</button><button class="ic" data-a="del" aria-label="Fjern delen">✕</button></div></div>`).join('');
  if(bx)document.querySelectorAll('.part').forEach((el,i)=>el.classList.toggle('now',i===bx.pi));
  if(!bx)$('bxbar').textContent=songInfo();
}
$('parts').addEventListener('click',e=>{const el=e.target.closest('[data-a]'),card=e.target.closest('.part');if(!el||!card)return;
  const i=+card.dataset.i,p=box.parts[i],a=el.dataset.a;
  if(a==='sel'){box.sel=i;if(bx){bx.pi=i;bx.bi=-1}}
  else if(a==='less')p.bars=Math.max(1,p.bars-1);else if(a==='more')p.bars=Math.min(64,p.bars+1);
  else if(a==='v'){p.v=+el.dataset.v}
  else if(a==='up'&&i>0){[box.parts[i-1],box.parts[i]]=[box.parts[i],box.parts[i-1]];if(box.sel===i)box.sel--}
  else if(a==='del'){box.parts.splice(i,1);box.sel=Math.min(box.sel,Math.max(0,box.parts.length-1))}
  else return;
  saveBox();renderParts();if(!bx)$('bxpart').textContent=box.parts[box.sel]?box.parts[box.sel].name:'–'});
$('parts').addEventListener('change',e=>{const el=e.target,card=el.closest('.part');if(!card)return;const p=box.parts[+card.dataset.i];
  if(el.dataset.a==='name')p.name=el.value;if(el.dataset.a==='fill')p.fill=el.checked;saveBox();if(!bx)renderBox()});
$('addpart').onclick=()=>{const last=box.parts[box.parts.length-1];box.parts.push(last?{...last,name:last.name==='Vers'?'Refreng':'Vers',v:last.name==='Vers'?3:2}:{name:'Vers',bars:8,v:2,fill:true});saveBox();renderParts()};
$('bmeter').onchange=e=>{box.meter=e.target.value;bxCache={};saveBox();const wasOn=!!bx;if(bx)boxStop();renderBox();if(wasOn)boxPlay()};
$('bstyle').onchange=e=>{box.style=e.target.value;bxCache={};saveBox()};
$('binst').onchange=e=>{box.inst[e.target.value]=e.target.checked;bxCache={};saveBox()};
$('brep').onchange=e=>{box.rep=e.target.value;saveBox()};
$('bcount').onchange=e=>{box.count=e.target.checked;saveBox()};
$('bvol').oninput=e=>{set.vol=+e.target.value;$('vol').value=set.vol;save();if(master)master.gain.value=set.vol};
$('bslow').onclick=()=>setBoxBpm(box.bpm-1);$('bfast').onclick=()=>setBoxBpm(box.bpm+1);
$('tap').onclick=()=>{const t=performance.now();if(taps.length&&t-taps[taps.length-1]>2000)taps=[];taps.push(t);if(taps.length>5)taps.shift();
  if(taps.length>=2){const iv=(taps[taps.length-1]-taps[0])/(taps.length-1);setBoxBpm(60000/iv)}};
$('fromtrack').onclick=()=>{if(!track)return;setBoxBpm(track.prBpm||track.bpm);box.meter=track.meter.name in METERS?track.meter.name:'4/4';if(track.style&&track.style!=='auto')box.style=track.style;bxCache={};saveBox();renderBox()};
$('bgo').onclick=()=>{bx?boxStop():boxPlay()};
function setView(v){
  if(v!=='live'){if(state==='practice')stopPractice();else if(state!=='idle')stop()}
  if(v!=='box'&&bx)boxStop();if(v!=='loop'&&lp)loopStop();if(v!=='ana'&&typeof ap!=='undefined'&&ap)anStop();
  if(v==='box')renderBox();if(v==='loop')renderLoop();if(v==='ana')renderAn();
  body.classList.toggle('vbox',v==='box');body.classList.toggle('vloop',v==='loop');body.classList.toggle('vana',v==='ana');document.querySelectorAll('#tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
  try{localStorage.setItem('trommevenn2-view',v)}catch(e){}
}
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>setView(b.dataset.v));


// --- loop maker: pad grid step sequencer with a fixed effect chain per channel ---
const SLABEL={k:'Kick',k2:'Kick myk',s:'Skarp',g:'Skarp ghost',clp:'Klapp',clp2:'Klapp 2',h:'Hi-hat',h2:'Hi-hat 2',o:'Åpen hi-hat',r:'Ride',c:'Crash',t1:'Tom høy',t2:'Tom lav',
  caj1:'Cajon slag',caj2:'Cajon bass',caj3:'Cajon tapp',cgo:'Conga',cgm:'Conga dempet',tum:'Tumba',bgh:'Bongo høy',bgl:'Bongo lav',tmb:'Tamburin',clv:'Claves',shk:'Shaker',shk2:'Shaker 2',wb1:'Woodblock',wb2:'Woodblock 2'};
const LCOL=['#ff8a1f','#f0525f','#ff9cc2','#1fa674','#4b8df5','#a3cc2f','#ffc917','#a184f0'];
const LMET={'4/4':{n:16,beat:4,sd:b=>60/b/4,swing:true},'3/4':{n:12,beat:4,sd:b=>60/b/4,swing:true},'6/8':{n:12,beat:6,sd:b=>60/b/6,swing:false},'12/8':{n:12,beat:3,sd:b=>60/b/3,swing:false}};
const ROOMS={rom:['Lite rom',.7,.5],plate:['Plate',1.8,.25],hall:['Stor hall',3.4,.6]};
const FXDEF={vol:.8,tone:0,punch:0,space:0,drive:0,len:1};
const mkCh=(sample,fx={})=>({sample,mute:false,...FXDEF,...fx,steps:[]});
const loop={bpm:96,meter:'4/4',bars:1,swing:0,room:'plate',sel:0,
  ch:[mkCh('k',{tone:-.15,punch:.45}),mkCh('s',{space:.25,punch:.2}),mkCh('clp',{space:.3}),mkCh('h',{tone:.25,len:.45,vol:.6}),mkCh('o',{len:.7,vol:.55}),mkCh('t2',{space:.2}),mkCh('cgo',{space:.15}),mkCh('shk',{vol:.5})]};
let loopSaved=false;try{const o=JSON.parse(localStorage.getItem('trommevenn-loop')||'null');if(o&&Array.isArray(o.ch)&&o.ch.length===8){Object.assign(loop,o);loopSaved=true}}catch(e){}
loop.mem=loop.mem||{};
const saveLoop=()=>{try{localStorage.setItem('trommevenn-loop',JSON.stringify(loop))}catch(e){}};
const lpN=()=>LMET[loop.meter].n*loop.bars;
function basicBeat(){
  const n=LMET[loop.meter].n,P={'4/4':{0:[0,8,10],1:[4,12],3:[0,2,4,6,8,10,12,14]},'3/4':{0:[0],1:[4,8],3:[0,2,4,6,8,10]},'6/8':{0:[0],1:[6],3:[0,2,4,6,8,10]},'12/8':{0:[0,6],1:[3,9],3:[0,1,2,3,4,5,6,7,8,9,10,11]}}[loop.meter];
  loop.ch.forEach((c,i)=>{c.steps=new Array(lpN()).fill(0);(P[i]||[]).forEach(p=>{for(let b=0;b<loop.bars;b++)c.steps[b*n+p]=i===3&&p%4===0?2:1})});
}
function fitSteps(){const N=lpN();loop.ch.forEach(c=>{const s=(c.steps||[]).slice(0,N);while(s.length<N)s.push(0);c.steps=s})}
if(!loopSaved)basicBeat();fitSteps();

// audio graph
let lch=null,lrev=null,lbus=null,lp=null,lpSched=null,openSrc=null;
function impulse(sec,damp){const sr=ctx.sampleRate,n=Math.round(sr*sec),b=ctx.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);let lpv=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;lpv+=(w-lpv)*(1-damp);d[i]=lpv*Math.pow(1-i/n,2.2)}}return b}
function setRoom(){if(!lrev)return;const r=ROOMS[loop.room]||ROOMS.plate;lrev.buffer=impulse(r[1],r[2])}
function driveCurve(d){const k=1+d*24,n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=Math.tanh(k*x)/Math.tanh(k)}return c}
async function loopAudio(){
  await initAudio();if(lch)return;
  lbus=ctx.createGain();lbus.connect(master);
  lrev=ctx.createConvolver();const rg=ctx.createGain();rg.gain.value=.8;lrev.connect(rg).connect(lbus);setRoom();
  lch=loop.ch.map(()=>{const n={in:ctx.createGain(),hp:ctx.createBiquadFilter(),lp:ctx.createBiquadFilter(),sh:ctx.createWaveShaper(),dry:ctx.createGain(),comp:ctx.createDynamicsCompressor(),wet:ctx.createGain(),out:ctx.createGain(),send:ctx.createGain()};
    n.hp.type='highpass';n.lp.type='lowpass';n.sh.oversample='2x';n.comp.attack.value=.03;n.comp.release.value=.1;n.comp.ratio.value=4;n.comp.knee.value=6;
    n.dl=ctx.createDelay(.05);n.dl.delayTime.value=.006; // the compressor looks 6 ms ahead: delay the dry path to match
    n.in.connect(n.hp).connect(n.lp).connect(n.sh);n.sh.connect(n.dl).connect(n.dry).connect(n.out);n.sh.connect(n.comp).connect(n.wet).connect(n.out);n.out.connect(lbus);n.out.connect(n.send).connect(lrev);return n});
  loop.ch.forEach((_,i)=>applyFx(i));
}
const PW=.4,DC=1.75;
function applyFx(i){
  if(!lch)return;const c=loop.ch[i],n=lch[i],t=ctx.currentTime;
  n.hp.frequency.setTargetAtTime(c.tone>0?30*Math.pow(2,c.tone*6.5):10,t,.02);
  n.lp.frequency.setTargetAtTime(c.tone<0?20000*Math.pow(2,c.tone*7):20000,t,.02);
  n.sh.curve=c.drive>.01?driveCurve(c.drive):null;
  n.comp.threshold.setTargetAtTime(-8-c.punch*32,t,.02);n.wet.gain.setTargetAtTime(c.punch*PW,t,.02);n.dry.gain.setTargetAtTime(1-.4*c.punch,t,.02);
  n.out.gain.setTargetAtTime(c.mute?0:c.vol*1.1/(1+DC*c.drive),t,.02);n.send.gain.setTargetAtTime(c.space*.9,t,.02);
}
function lpHit(i,t,v){
  const c=loop.ch[i],b=buf[c.sample];if(!b||!lch)return;
  const s=ctx.createBufferSource();s.buffer=b;const g=ctx.createGain();s.connect(g).connect(lch[i].in);
  const amp=Math.min(1.3,v*(MIX[c.sample]||.7)*1.25);g.gain.setValueAtTime(amp,t);s.start(t);
  if(c.len<.98){const hold=.012+c.len*c.len*.35,tau=.012+c.len*.18;g.gain.setTargetAtTime(0,t+hold,tau);s.stop(t+hold+tau*7)}
  if(c.sample==='h'||c.sample==='h2'){if(openSrc){try{openSrc.stop(t)}catch(e){}openSrc=null}}
  if(c.sample==='o')openSrc=s;
}

// sequencer
function lpSd(){return LMET[loop.meter].sd(loop.bpm)}
function lpTime(n){const m=LMET[loop.meter],sd=lpSd();return lp.t0+n*sd+(m.swing&&n%2?loop.swing*sd*.66:0)}
async function loopPlay(){await loopAudio();lp={t0:ctx.currentTime+.08,step:0,q:[],skip:new Set()};body.classList.add('lpon');lpSched=every(loopTick);requestAnimationFrame(loopDraw)}
function loopStop(){never(lpSched);lpSched=null;lp=null;body.classList.remove('lpon');lpShown=-1;document.querySelectorAll('.ph').forEach(e=>e.classList.remove('ph'))}
function loopTick(){
  if(!lp)return;const now=ctx.currentTime,N=lpN();
  for(let g=0;g<64;g++){const t=lpTime(lp.step);if(t>=now+.1)break;
    if(t>=now-.01){const st=lp.step%N;loop.ch.forEach((c,i)=>{const v=c.steps[st];if(v&&!c.mute&&!lp.skip.delete(i+':'+lp.step))lpHit(i,t,v===2?1:.72)});lp.q.push({t,st});if(lp.q.length>64)lp.q.shift()}
    lp.step++}
}
let lpShown=-1;
function loopDraw(){
  if(!lp)return;const now=ctx.currentTime;let cur=null;for(const q of lp.q)if(q.t<=now)cur=q;
  if(cur&&cur.st!==lpShown){lpShown=cur.st;document.querySelectorAll('.ph').forEach(e=>e.classList.remove('ph'));
    document.querySelectorAll(`[data-st="${cur.st}"]`).forEach(e=>e.classList.add('ph'))}
  requestAnimationFrame(loopDraw);
}
function setLoopBpm(v){const old=lpSd();loop.bpm=Math.max(40,Math.min(240,Math.round(v)));$('lbpm').textContent=loop.bpm;saveLoop();
  if(lp){const t=lp.t0+lp.step*old;lp.t0=t-lp.step*lpSd()}}

// knobs
function knob(host,o){
  host.innerHTML=`<div class="kn" role="slider" tabindex="0" aria-label="${o.label}"><svg viewBox="0 0 48 48"><path class="kt" d=""/><path class="kv" d=""/><circle class="kd" r="3"/></svg></div><b>${o.label}</b><span></span>`;
  const el=host.firstChild,tr=el.querySelector('.kt'),va=el.querySelector('.kv'),dot=el.querySelector('.kd'),lab=host.querySelector('span');
  const A=a=>{const r=(a+90)*Math.PI/180;return[24+18*Math.cos(r),24+18*Math.sin(r)]},arc=(a0,a1)=>{const [x0,y0]=A(a0),[x1,y1]=A(a1);return`M${x0} ${y0}A18 18 0 ${a1-a0>180?1:0} 1 ${x1} ${y1}`};
  tr.setAttribute('d',arc(45,315));
  const draw=v=>{const f=(v-o.min)/(o.max-o.min),a=45+270*f,z=o.bip?180:45;va.setAttribute('d',a>=z?arc(z,Math.max(a,z+.1)):arc(a,z));const [x,y]=A(a);dot.setAttribute('cx',x);dot.setAttribute('cy',y);
    el.setAttribute('aria-valuenow',v.toFixed(2));el.setAttribute('aria-valuetext',o.fmt(v));lab.textContent=o.fmt(v)};
  let v=o.get();draw(v);
  const set=nv=>{v=Math.max(o.min,Math.min(o.max,nv));draw(v);o.set(v)};
  let sy=0,sv=0;
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);sy=e.clientY;sv=v;e.preventDefault()};
  el.onpointermove=e=>{if(!el.hasPointerCapture(e.pointerId))return;set(sv+(sy-e.clientY)/(o.px||140)*(o.max-o.min))};
  el.ondblclick=()=>set(o.def);
  el.onkeydown=e=>{const st=(o.max-o.min)/20;if(e.key==='ArrowUp'||e.key==='ArrowRight'){set(v+st);e.preventDefault()}if(e.key==='ArrowDown'||e.key==='ArrowLeft'){set(v-st);e.preventDefault()}};
  return{refresh(){v=o.get();draw(v)}};
}
const pct=v=>Math.round(v*100)+' %';
const FXK=[['vol','Volum',0,1,FXDEF.vol,false,pct],['tone','Tone',-1,1,0,true,v=>Math.abs(v)<.05?'Nøytral':v<0?'Mørk '+Math.round(-v*100):'Lys '+Math.round(v*100)],
  ['punch','Trøkk',0,1,0,false,pct],['space','Rom',0,1,0,false,pct],['drive','Drive',0,1,0,false,v=>v<.05?'Av':pct(v)],['len','Lengde',.05,1,1,false,v=>v>.97?'Full':pct(v)]];
let fxKnobs=[];
function renderLoop(){
  const m=LMET[loop.meter],N=lpN(),c=loop.ch[loop.sel],col=LCOL[loop.sel],cols={'4/4':8,'3/4':4,'6/8':6,'12/8':6}[loop.meter];
  $('lbpm').textContent=loop.bpm;
  $('lmeter').innerHTML=Object.keys(LMET).map(k=>`<label><input type="radio" name="lm" value="${k}"${k===loop.meter?' checked':''}>${k}</label>`).join('');
  $('lbars').innerHTML=[1,2].map(k=>`<label><input type="radio" name="lb" value="${k}"${k===loop.bars?' checked':''}>${k} takt${k>1?'er':''}</label>`).join('');
  $('lroom').innerHTML=Object.entries(ROOMS).map(([k,r])=>`<label><input type="radio" name="lr" value="${k}"${k===loop.room?' checked':''}>${r[0]}</label>`).join('');
  const sg=$('lsteps');sg.style.setProperty('--cols',cols);sg.style.setProperty('--c',col);
  sg.innerHTML=c.steps.map((v,i)=>`<button class="st${v?' v'+v:''}${i%m.beat===0?' bt':''}" data-st="${i}" aria-label="Steg ${i+1}${v?', på':''}" aria-pressed="${!!v}"></button>`).join('');
  $('lpads').innerHTML=loop.ch.map((ch,i)=>`<button class="pad${i===loop.sel?' sel':''}${ch.mute?' mu':''}" data-p="${i}" style="--c:${LCOL[i]}">${SLABEL[ch.sample]||ch.sample}</button>`).join('');
  $('lfxname').textContent=SLABEL[c.sample];$('lfxname').style.setProperty('--c',col);
  $('lsample').innerHTML=Object.entries(SLABEL).map(([k,n])=>`<option value="${k}"${k===c.sample?' selected':''}>${n}</option>`).join('');
  $('lmute').setAttribute('aria-pressed',c.mute);$('lmute').textContent=c.mute?'Dempet':'Demp';
  const fx=$('lfx');if(!fxKnobs.length){fx.innerHTML=FXK.map(f=>`<div class="kw" data-k="${f[0]}"></div>`).join('');
    fxKnobs=FXK.map(([k,l,mn,mx,df,bip,fmt],j)=>knob(fx.children[j],{label:l,min:mn,max:mx,def:df,bip,fmt,get:()=>loop.ch[loop.sel][k],set:v=>{loop.ch[loop.sel][k]=v;applyFx(loop.sel);saveLoop()}}))}
  else fxKnobs.forEach(k=>k.refresh());
  fx.style.setProperty('--c',col);
  if(!swingKnob)swingKnob=knob($('lswing'),{label:'Swing',min:0,max:.6,def:0,fmt:v=>v<.02?'Av':Math.round(v/.6*100)+' %',get:()=>loop.swing,set:v=>{loop.swing=v;saveLoop()}});else swingKnob.refresh();
  $('lswing').hidden=!m.swing;
  const ov=$('lover');ov.style.setProperty('--n',N);
  ov.innerHTML=loop.ch.map((ch,i)=>`<span class="ol" style="--c:${LCOL[i]}">${SLABEL[ch.sample]}</span>`+ch.steps.map((v,s)=>`<button class="oc${v?' on':''}${s%m.beat===0?' bt':''}" data-r="${i}" data-st="${s}" style="--c:${LCOL[i]}" aria-label="${SLABEL[ch.sample]} steg ${s+1}"></button>`).join('')).join('');
}
let swingKnob=null;
function setStep(i,v){const c=loop.ch[loop.sel];pushUndo();c.steps[i]=v;const b=document.querySelector(`#lsteps .st[data-st="${i}"]`);
  if(b){b.className='st'+(v?' v'+v:'')+(i%LMET[loop.meter].beat===0?' bt':'');b.setAttribute('aria-pressed',!!v)}saveLoop();renderOver()}
let press=null;
$('lsteps').onpointerdown=e=>{const b=e.target.closest('.st');if(!b)return;const i=+b.dataset.st;
  press={i,done:false,timer:setTimeout(()=>{press.done=true;const c=loop.ch[loop.sel];setStep(i,c.steps[i]===2?1:2);navigator.vibrate&&navigator.vibrate(15)},420)}};
$('lsteps').onpointerup=e=>{if(!press)return;clearTimeout(press.timer);const b=e.target.closest('.st');
  if(!press.done&&b&&+b.dataset.st===press.i){const c=loop.ch[loop.sel];setStep(press.i,c.steps[press.i]?0:1)}press.skipClick=true;setTimeout(()=>press=null,0)};
$('lsteps').onpointercancel=()=>{if(press)clearTimeout(press.timer);press=null};
$('lsteps').oncontextmenu=e=>e.preventDefault();
$('lsteps').onclick=e=>{if(press&&press.skipClick)return;const b=e.target.closest('.st');if(!b||e.detail)return;const i=+b.dataset.st,c=loop.ch[loop.sel];setStep(i,c.steps[i]?0:1)};
function renderOver(){const m=LMET[loop.meter];document.querySelectorAll('#lover .oc').forEach(b=>{const v=loop.ch[+b.dataset.r].steps[+b.dataset.st];b.classList.toggle('on',!!v)})}
$('lover').onclick=e=>{const b=e.target.closest('.oc');if(!b)return;pushUndo();const c=loop.ch[+b.dataset.r],i=+b.dataset.st;c.steps[i]=c.steps[i]?0:1;saveLoop();renderLoop()};
// pads only select a sound: they never add hits. A preview plays only while stopped.
async function padHit(i){
  if(loop.sel!==i){loop.sel=i;saveLoop();renderLoop()}
  const nb=document.querySelector(`#lpads .pad[data-p="${i}"]`);nb&&nb.classList.add('hit');setTimeout(()=>nb&&nb.classList.remove('hit'),140);
  if(!lp){await loopAudio();lpHit(i,ctx.currentTime+.005,.9)}
}
$('lpads').onclick=e=>{const b=e.target.closest('.pad');if(!b)return;padHit(+b.dataset.p)};
const PADKEYS='asdfghjk';
document.addEventListener('keydown',e=>{if(!body.classList.contains('vloop')||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select'))return;
  const k=PADKEYS.indexOf(e.key.toLowerCase());if(k>=0){e.preventDefault();padHit(k)}
  else if((e.key==='z'||e.key==='Z')){undo()}});
// undo
let undoStack=[],lastRecUndo=0;
function pushUndo(fromRec){const t=performance.now();if(fromRec&&t-lastRecUndo<1500){lastRecUndo=t;return}lastRecUndo=fromRec?t:0;
  undoStack.push(JSON.stringify(loop.ch.map(c=>c.steps)));if(undoStack.length>30)undoStack.shift();$('lundo').disabled=false}
function undo(){const s=undoStack.pop();if(!s)return;JSON.parse(s).forEach((st,i)=>loop.ch[i].steps=st);fitSteps();saveLoop();renderLoop();$('lundo').disabled=!undoStack.length}
$('lsample').onchange=e=>{loop.ch[loop.sel].sample=e.target.value;saveLoop();renderLoop();loopAudio().then(()=>lpHit(loop.sel,ctx.currentTime+.005,.9))};
$('lmute').onclick=()=>{const c=loop.ch[loop.sel];c.mute=!c.mute;applyFx(loop.sel);saveLoop();renderLoop()};
$('lclear').onclick=()=>{pushUndo();loop.ch[loop.sel].steps.fill(0);saveLoop();renderLoop()};
$('lclearall').onclick=()=>{pushUndo();loop.ch.forEach(c=>c.steps.fill(0));saveLoop();renderLoop()};
$('lbasic').onclick=()=>{pushUndo();basicBeat();saveLoop();renderLoop()};
$('lmeter').onchange=e=>{loop.mem[loop.meter]={bars:loop.bars,steps:loop.ch.map(c=>c.steps.slice())};loop.meter=e.target.value;const mm=loop.mem[loop.meter];
  if(mm){loop.bars=mm.bars;loop.ch.forEach((c,i)=>c.steps=(mm.steps[i]||[]).slice());fitSteps()}else{loop.bars=1;basicBeat()}saveLoop();renderLoop();if(lp){lp.t0=ctx.currentTime+.05;lp.step=0}};
$('lbars').onchange=e=>{const old=lpN();loop.bars=+e.target.value;fitSteps();if(loop.bars===2)loop.ch.forEach(c=>{for(let i=old;i<c.steps.length;i++)c.steps[i]=c.steps[i-old]});saveLoop();renderLoop()};
$('lroom').onchange=e=>{loop.room=e.target.value;setRoom();saveLoop()};
$('lslow').onclick=()=>setLoopBpm(loop.bpm-1);$('lfast').onclick=()=>setLoopBpm(loop.bpm+1);
let ltaps=[];$('ltap').onclick=()=>{const t=performance.now();if(ltaps.length&&t-ltaps[ltaps.length-1]>2000)ltaps=[];ltaps.push(t);if(ltaps.length>5)ltaps.shift();if(ltaps.length>=2)setLoopBpm(60000/((ltaps[ltaps.length-1]-ltaps[0])/(ltaps.length-1)))};
$('lgo').onclick=()=>{lp?loopStop():loopPlay()};
$('lundo').onclick=undo;$('lundo').disabled=true;
document.addEventListener('keydown',e=>{if(e.code==='Space'&&body.classList.contains('vloop')&&!e.target.closest('input,select,button,.kn')){e.preventDefault();lp?loopStop():loopPlay()}});

// --- analog-style rhythm machine: every sound synthesised with Web Audio ---
const AV=[ // id, name, short, default tune/decay/tone/level
  ['bd','Basstromme','BD',{tune:0,decay:.55,tone:.4,lvl:.9}],['sd','Skarptromme','SD',{tune:0,decay:.45,tone:.55,lvl:.75}],
  ['lt','Lav tom','LT',{tune:0,decay:.5,tone:.3,lvl:.7}],['mt','Mid tom','MT',{tune:0,decay:.5,tone:.3,lvl:.7}],['ht','Høy tom','HT',{tune:0,decay:.5,tone:.3,lvl:.7}],
  ['rs','Rimshot','RS',{tune:0,decay:.3,tone:.5,lvl:.6}],['cp','Klapp','CP',{tune:0,decay:.45,tone:.5,lvl:.7}],['cb','Cowbell','CB',{tune:0,decay:.4,tone:.5,lvl:.5}],
  ['cy','Cymbal','CY',{tune:0,decay:.6,tone:.5,lvl:.45}],['oh','Åpen hi-hat','OH',{tune:0,decay:.45,tone:.6,lvl:.5}],['ch','Lukket hi-hat','CH',{tune:0,decay:.3,tone:.6,lvl:.55}],
  ['cg','Conga','CG',{tune:0,decay:.45,tone:.4,lvl:.6}]];
const ACOL=['#ff7566','#ffa02e','#ffd54a','#43c497'].flatMap(c=>[c,c,c,c]);
const APRE={ // own starter patterns, 16 steps
  tom:{},
  elektro:{bd:'x.....x...x.....',sd:'....x.......x...',ch:'x.x.x.x.x.x.x.x.',oh:'..............x.',cp:'....x.......x...',ac:'x...x...x...x...'},
  hiphop:{bd:'x......x..x.....',sd:'....x.......x...',ch:'x.xxx.x.x.xxx.x.',rs:'.......x......x.',ac:'....x.......x...'},
  disco:{bd:'x...x...x...x...',sd:'....x.......x...',oh:'..x...x...x...x.',ch:'x...x...x...x...',cb:'x..x..x...x..x..',ac:'..x...x...x...x.'},
  latin:{bd:'x..x..x...x..x..',cg:'..x..x...x.x..x.',rs:'x..x...x..x.x...',cb:'x.x.xx.x.x.xx.x.',ch:'xxxxxxxxxxxxxxxx'}};
const APRE6={ // startmønstre i 6/8: 12 steg, to slag med seks steg i hvert
  tom:{},
  ballade:{bd:'x.........x.',sd:'......x.....',ch:'x.x.x.x.x.x.',ac:'x.....x.....'},
  rock:{bd:'x...x.....x.',sd:'......x.....',ch:'x.x.x.x.x...',oh:'..........x.',ac:'x.....x.....'},
  hiphop:{bd:'x....x..x...',sd:'......x.....',ch:'x.xxx.x.xxxx',rs:'..........x.',ac:'......x.....'},
  afro:{bd:'x.....x.....',cb:'x.x.xx.x.x.x',cg:'..x..x..x.xx',rs:'x..x..x..x..'}};
const ANAVN={tom:'Tomt',elektro:'Elektro',hiphop:'Hiphop',disco:'Disco',latin:'Latin',ballade:'Ballade',rock:'Rock',afro:'Afro'};
// 6/8 har egne mønstre og eget tempo, så beaten i 4/4 og 3/4 er urørt når man bytter.
const an={six:false,bpmAlt:60,pat6:null,bpm:112,meter:16,mode:'A',swing:0,acc:.6,vol:.85,sel:0,rec:false,pat:{A:{},B:{}},v:{}};
AV.forEach(([id,,,d])=>an.v[id]={...d});
let anSaved=false;try{const o=JSON.parse(localStorage.getItem('trommevenn-analog')||'null');if(o&&o.pat&&o.v){Object.assign(an,o);AV.forEach(([id,,,d])=>an.v[id]={...d,...(o.v[id]||{})});anSaved=true;if(!o.v2){an.rec=false;an.v2=1}}}catch(e){}
an.v2=1;
const saveAn=()=>{try{localStorage.setItem('trommevenn-analog',JSON.stringify(an))}catch(e){}};
const anIds=[...AV.map(a=>a[0]),'ac'];
const anP=()=>an.six?an.pat6:an.pat,anPre=()=>an.six?APRE6:APRE;
function anFit(){for(const P of ['A','B']){anP()[P]=anP()[P]||{};for(const id of anIds){const s=(anP()[P][id]||[]).slice(0,16);while(s.length<16)s.push(0);anP()[P][id]=s}}}
function anPreset(name,P){const pr=anPre()[name]||{};anP()[P]={};for(const id of anIds)anP()[P][id]=[...(pr[id]||'').padEnd(16,'.')].map(c=>c==='x'?1:0)}
if(!anSaved){anPreset('elektro','A');anPreset('elektro','B');anP().B.oh=[...'..x...x...x...x.'].map(c=>c==='x'?1:0);anP().B.cp=[...'....x.......x.xx'].map(c=>c==='x'?1:0)}
if(!an.pat6){const f=an.six;an.six=true;an.pat6={A:{},B:{}};anPreset('ballade','A');anPreset('rock','B');an.six=f}
anFit();

// synthesis
let anBus=null,anNoise=null,anOH=null;
function anAudio(){if(anBus)return;anBus=ctx.createGain();anBus.gain.value=an.vol;anBus.connect(master);
  const n=ctx.sampleRate*2,b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;anNoise=b}
const tn=v=>Math.pow(2,v*.6);
function env(g,t,peak,dec,att=.001){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+att);g.gain.setTargetAtTime(0,t+att,dec/4)}
function osc(type,f,t,len,dest){const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);o.connect(dest);o.start(t);o.stop(t+len);return o}
function noise(t,len,dest){const s=ctx.createBufferSource();s.buffer=anNoise;s.connect(dest);s.start(t,Math.random()*1.5);s.stop(t+len);return s}
function filt(type,f,q=.7){const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;return b}
function gainTo(dest,v=1){const g=ctx.createGain();g.gain.value=v;g.connect(dest);return g}
function metal(t,len,f0,dest){const r=[2,3,4.16,5.43,6.79,8.21];r.forEach(k=>osc('square',f0*k,t,len,dest))}
function anVoice(id,t,vel){
  const p=an.v[id],T=tn(p.tune),out=gainTo(anBus,p.lvl*vel);let g;
  switch(id){
  case 'bd':{const dec=.15+p.decay*1.4,o=ctx.createOscillator();o.type='sine';g=gainTo(out);o.connect(g);
    o.frequency.setValueAtTime(55*T*2.6,t);o.frequency.exponentialRampToValueAtTime(55*T,t+.045);env(g,t,.95,dec);o.start(t);o.stop(t+dec*2.2);
    const c=gainTo(out);env(c,t,.25+p.tone*.6,.012);const ns=ctx.createBufferSource();ns.buffer=anNoise;const hp=filt('lowpass',2000+p.tone*6000);ns.connect(hp).connect(c);ns.start(t);ns.stop(t+.03);break}
  case 'sd':{const dec=.08+p.decay*.18,ndec=.08+p.decay*.35;g=gainTo(out);env(g,t,.7,dec);osc('triangle',180*T,t,dec*2.5,g);osc('sine',330*T,t,dec*2.5,g);
    const ng=gainTo(out);env(ng,t,.55+p.tone*.4,ndec);const hp=filt('highpass',1200+p.tone*3500);hp.connect(ng);noise(t,ndec*3,hp);break}
  case 'lt':case 'mt':case 'ht':case 'cg':{const base={lt:85,mt:125,ht:175,cg:310}[id]*T,dec=(id==='cg'?.08:.15)+p.decay*(id==='cg'?.25:.6);
    const o=ctx.createOscillator();o.type='sine';g=gainTo(out);o.connect(g);o.frequency.setValueAtTime(base*1.25,t);o.frequency.exponentialRampToValueAtTime(base,t+.06);env(g,t,1,dec);o.start(t);o.stop(t+dec*2.5);
    if(id!=='cg'){const ng=gainTo(out);env(ng,t,.08+p.tone*.15,.04);const lp=filt('lowpass',3000);lp.connect(ng);noise(t,.08,lp)}break}
  case 'rs':{g=gainTo(out);env(g,t,1.4,.015+p.decay*.03);const bp=filt('bandpass',1700*T,3);bp.connect(g);osc('triangle',1700*T,t,.08,bp);osc('square',455*T,t,.08,bp);break}
  case 'cp':{const bp=filt('bandpass',1000+p.tone*800,1.4);g=gainTo(out);bp.connect(g);const tail=.08+p.decay*.45;
    g.gain.setValueAtTime(0,t);[0,.011,.022].forEach(o=>{g.gain.setValueAtTime(2,t+o);g.gain.setTargetAtTime(.2,t+o+.001,.003)});g.gain.setValueAtTime(1.6,t+.031);g.gain.setTargetAtTime(0,t+.031,tail/4);noise(t,tail*2+.05,bp);break}
  case 'cb':{const bp=filt('bandpass',800*T+p.tone*600,2.5);g=gainTo(out);bp.connect(g);const dec=.08+p.decay*.5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.001);g.gain.setTargetAtTime(.4,t+.001,.01);g.gain.setTargetAtTime(0,t+.03,dec/4);
    osc('square',540*T,t,dec*2,bp);osc('square',800*T,t,dec*2,bp);break}
  case 'cy':case 'oh':case 'ch':{const dec=id==='ch'?.025+p.decay*.06:id==='oh'?.12+p.decay*.6:.4+p.decay*2.2;
    const hp=filt('highpass',(id==='cy'?5000:7000)+p.tone*3000),bp=filt('bandpass',id==='cy'?7500:10000,.9);g=gainTo(out);bp.connect(hp).connect(g);env(g,t,id==='cy'?.9:1.1,dec);metal(t,dec*2.6,40*T,bp);
    if(id==='ch'&&anOH){try{anOH.gain.cancelScheduledValues(t);anOH.gain.setTargetAtTime(0,t,.008)}catch(e){}anOH=null}
    if(id==='oh')anOH=g;break}
  }
}

// sequencer
let ap=null,apSched=null,apShown=-1;
const anSd=()=>60/an.bpm/(an.six?6:4);
function anTime(n){const sd=anSd();return ap.t0+n*sd+(n%2&&!an.six?an.swing*sd*.66:0)}
function anPatFor(n){const bar=Math.floor(n/an.meter);return an.mode==='AB'?(bar%2?'B':'A'):an.mode}
async function anPlay(){await initAudio();anAudio();ap={t0:ctx.currentTime+.08,step:0,q:[],skip:new Set()};body.classList.add('apon');apSched=every(anTick);requestAnimationFrame(anDraw)}
function anStop(){never(apSched);apSched=null;ap=null;body.classList.remove('apon');apShown=-1;document.querySelectorAll('.ak.ph').forEach(e=>e.classList.remove('ph'));$('apat').dataset.now=''}
function anTick(){
  if(!ap)return;const now=ctx.currentTime;
  for(let g=0;g<64;g++){const t=anTime(ap.step);if(t>=now+.1)break;
    if(t>=now-.01){const st=ap.step%an.meter,P=anP()[anPatFor(ap.step)],acc=P.ac[st]?1+an.acc*.8:1;
      for(const [id] of AV)if(P[id][st]&&!ap.skip.delete(id+':'+ap.step))anVoice(id,t,acc*.8);
      ap.q.push({t,st,P:anPatFor(ap.step)});if(ap.q.length>64)ap.q.shift()}
    ap.step++}
}
function anDraw(){if(!ap)return;const now=ctx.currentTime;let cur=null;for(const q of ap.q)if(q.t<=now)cur=q;
  if(cur&&cur.st!==apShown){apShown=cur.st;document.querySelectorAll('.ak.ph').forEach(e=>e.classList.remove('ph'));const k=document.querySelector(`.ak[data-k="${cur.st}"]`);k&&k.classList.add('ph');$('apat').dataset.now=cur.P}
  requestAnimationFrame(anDraw)}
function setAnBpm(v){const old=ap?anSd():0;an.bpm=Math.max(40,Math.min(240,Math.round(v)));$('abpm').textContent=an.bpm;saveAn();
  if(ap){const t=ap.t0+ap.step*old;ap.t0=t-ap.step*anSd()}tempoKnob&&tempoKnob.refresh()}

// panel
let anKnobs=[],tempoKnob=null,anGlobal=[];
const editPat=()=>an.mode==='AB'?(an.edit||'A'):an.mode;
function renderAn(){
  const P=anP()[editPat()],sel=anIds[an.sel],row=P[sel];
  $('abpm').textContent=an.bpm;
  $('apat').innerHTML=[['A','A'],['B','B'],['AB','A+B']].map(([k,n])=>`<label><input type="radio" name="am" value="${k}"${k===an.mode?' checked':''}>${n}</label>`).join('');
  $('aedit').hidden=an.mode!=='AB';$('aedit').innerHTML=['A','B'].map(k=>`<label><input type="radio" name="ae" value="${k}"${k===editPat()?' checked':''}>Rediger ${k}</label>`).join('');
  $('apreset').innerHTML='<option value="">Velg startmønster</option>'+Object.keys(anPre()).map(k=>`<option value="${k}">${ANAVN[k]}</option>`).join('');
  $('akeys').classList.toggle('seks',an.six);$('asteg').textContent=an.meter;$('ataktnote').hidden=!an.six;
  $('ameter').innerHTML=[[16,'4/4'],[12,'3/4'],['6/8','6/8']].map(([k,n])=>`<label><input type="radio" name="amt" value="${k}"${k===(an.six?'6/8':an.meter)?' checked':''}>${n}</label>`).join('');
  $('avoices').innerHTML=[...AV.map(([id,n,s],i)=>`<button class="av${i===an.sel?' sel':''}" data-i="${i}"><b>${s}</b><span>${n.replace('tromme','')}</span></button>`),`<button class="av acc${an.sel===AV.length?' sel':''}" data-i="${AV.length}"><b>AC</b><span>Aksent</span></button>`].join('');
  $('akeys').innerHTML=Array.from({length:an.six?12:16},(_,i)=>`<button class="ak${row[i]?' on':''}${i>=an.meter?' off':''}" data-k="${i}" style="--k:${ACOL[an.six?(i<6?0:8):i]}" aria-label="Steg ${i+1}" aria-pressed="${!!row[i]}"${i>=an.meter?' disabled':''}><i></i><span>${an.six?(i%2?'og':i/2+1):i+1}</span></button>`).join('');
  $('aname').textContent=sel==='ac'?'Aksent':AV[an.sel][1];
  const vk=$('avk');vk.hidden=sel==='ac';$('aacchint').hidden=sel!=='ac';
  if(!anKnobs.length){vk.innerHTML='<div class="kw"></div>'.repeat(4);
    anKnobs=[['lvl','Nivå',0,1,.7,false,pct],['tune','Tune',-1,1,0,true,v=>(v>0?'+':'')+Math.round(v*7)],['decay','Decay',0,1,.5,false,pct],['tone','Tone',0,1,.5,false,pct]]
      .map(([k,l,mn,mx,df,bip,fmt],j)=>knob(vk.children[j],{label:l,min:mn,max:mx,def:df,bip,fmt,get:()=>an.v[anIds[an.sel]]?.[k]??df,set:v=>{const id=anIds[an.sel];if(!an.v[id])return;an.v[id][k]=v;saveAn()}}))}
  else anKnobs.forEach(k=>k.refresh());
  if(!anGlobal.length){const g=$('aglob');g.innerHTML='<div class="kw"></div>'.repeat(4);
    tempoKnob=knob(g.children[0],{label:'Tempo',min:40,max:240,def:112,px:800,fmt:v=>Math.round(v)+' BPM',get:()=>an.bpm,set:v=>setAnBpm(v)});
    anGlobal=[tempoKnob,knob(g.children[1],{label:'Shuffle',min:0,max:.6,def:0,fmt:v=>v<.02?'Av':Math.round(v/.6*100)+' %',get:()=>an.swing,set:v=>{an.swing=v;saveAn()}}),
      knob(g.children[2],{label:'Aksent',min:0,max:1,def:.6,fmt:pct,get:()=>an.acc,set:v=>{an.acc=v;saveAn()}}),
      knob(g.children[3],{label:'Volum',min:0,max:1,def:.85,fmt:pct,get:()=>an.vol,set:v=>{an.vol=v;if(anBus)anBus.gain.value=v;saveAn()}})]}
  else anGlobal.forEach(k=>k.refresh());
  $('aglob').children[1].hidden=an.six;
}
$('akeys').onclick=e=>{const k=e.target.closest('.ak');if(!k||k.disabled)return;const i=+k.dataset.k,row=anP()[editPat()][anIds[an.sel]];row[i]=row[i]?0:1;
  k.classList.toggle('on',!!row[i]);k.setAttribute('aria-pressed',!!row[i]);saveAn()};
// the sound selector only selects: it never adds hits. A preview plays only while stopped.
$('avoices').onclick=async e=>{const b=e.target.closest('.av');if(!b)return;const i=+b.dataset.i,id=anIds[i];
  if(an.sel!==i){an.sel=i;saveAn();renderAn()}
  if(!ap&&id!=='ac'){await initAudio();anAudio();anVoice(id,ctx.currentTime+.005,.85)}};
$('apat').onchange=e=>{an.mode=e.target.value;saveAn();renderAn()};
$('aedit').onchange=e=>{an.edit=e.target.value;saveAn();renderAn()};
$('ameter').onchange=e=>{const six=e.target.value==='6/8';if(six!==an.six)[an.bpm,an.bpmAlt]=[an.bpmAlt,an.bpm];an.six=six;an.meter=six?12:+e.target.value;saveAn();renderAn();if(ap){ap.t0=ctx.currentTime+.05;ap.step=0;ap.q=[];ap.skip.clear()}};
$('apreset').onchange=e=>{const v=e.target.value;if(!v)return;anPreset(v,editPat());anFit();saveAn();renderAn();e.target.value=''};
const heardPats=()=>an.mode==='AB'?['A','B']:[editPat()];
$('aclear').onclick=()=>{for(const P of heardPats())for(const id of anIds)anP()[P][id].fill(0);if(ap)ap.skip.clear();saveAn();renderAn()};
$('aclr1').onclick=()=>{const id=anIds[an.sel];for(const P of heardPats())anP()[P][id].fill(0);if(ap)ap.skip.clear();saveAn();renderAn()};
$('atap').onclick=(()=>{let taps=[];return()=>{const t=performance.now();if(taps.length&&t-taps[taps.length-1]>2000)taps=[];taps.push(t);if(taps.length>5)taps.shift();if(taps.length>=2)setAnBpm(60000/((taps[taps.length-1]-taps[0])/(taps.length-1)))}})();
$('ago').onclick=()=>{ap?anStop():anPlay()};
for(const [id,d] of [['aslow',-1],['afast',1]]){const el=$(id);let tm=null,iv=null;const end=()=>{clearTimeout(tm);clearInterval(iv);tm=iv=null};
  el.onpointerdown=e=>{e.preventDefault();setAnBpm(an.bpm+d);tm=setTimeout(()=>{iv=setInterval(()=>setAnBpm(an.bpm+d),70)},400)};el.onpointerup=el.onpointerleave=el.onpointercancel=end;
  el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setAnBpm(an.bpm+d)}}}
document.addEventListener('keydown',e=>{if(e.code==='Space'&&body.classList.contains('vana')&&!e.target.closest('input,select,button,.kn')){e.preventDefault();ap?anStop():anPlay()}});


let lastView='box';try{lastView=localStorage.getItem('trommevenn2-view')||'box'}catch(e){}
setView(['box','loop','ana'].includes(lastView)?lastView:'box');

// waveform
const cv=$('wave'),g2=cv.getContext('2d');
function draw(){
  const dpr=devicePixelRatio||1,w=cv.clientWidth,h=cv.clientHeight;
  if(cv.width!==w*dpr||cv.height!==h*dpr){cv.width=w*dpr;cv.height=h*dpr}
  g2.setTransform(dpr,0,0,dpr,0,0);g2.clearRect(0,0,w,h);
  if(state==='practice'&&prac){const now=ctx.currentTime,span=3.5,t0=now-span;
    g2.fillStyle='#3a2e25';for(let x=6;x<w;x+=6)g2.fillRect(x,h/2-1,3,2);
    g2.fillStyle='#f2a93b';for(const t of hits){if(t<t0||t>now)continue;g2.fillRect((t-t0)/span*w-1,10,3,h-20)}
    let cur=null;for(const b of prac.beats)if(b.t<=now)cur=b;
    [...$('lvl').children].forEach((el,i)=>el.classList.toggle('on',!!cur&&i===cur.bb));
    requestAnimationFrame(draw);return}
  if(state==='idle'||!det){g2.fillStyle='#3a2e25';for(let x=6;x<w;x+=6)g2.fillRect(x,h/2-1,3,2);return}
  const now=ctx.currentTime,span=3.5,t0=now-span,lat=latency();
  g2.fillStyle='#f2a93b55';for(const t of hits){const tt=t+lat;if(tt<t0||tt>now)continue;g2.fillRect((tt-t0)/span*w-1,6,2,h-12)}
  g2.fillStyle=state==='play'?'#3fc1b0':'#3fc1b0aa';
  const L=det.levels;
  for(let i=L.length-1;i>=0;i--){const p=L[i];if(p.t<t0)break;const x=(p.t-t0)/span*w;const a=Math.min(1,Math.pow(p.pk*3,.6));const bh=Math.max(2,a*(h-16));g2.fillRect(x,(h-bh)/2,2.2,bh)}
  requestAnimationFrame(draw);
}
draw();
if(location.hash==='#debug')window.__tv={get det(){return det},get grid(){return grid},get ctx(){return ctx},get node(){return node},get meter(){return meter},get barOffset(){return barOffset},get key(){return keyShown},get level(){return level},get pat(){return pat},get feel(){return feel},get state(){return state},get track(){return track},get prac(){return prac},get bx(){return bx},box,loop,get lp(){return lp},get lch(){return lch},loopAudio,lpHit,applyFx,get master(){return master},get tw(){return tw},an,get ap(){return ap},anVoice};

// ui
$('go').onclick=()=>{state==='idle'?start():state==='practice'?stopPractice():stop()};
$('act').onclick=()=>{$('act').dataset.do==='create'?createTrack():startPractice()};
$('slower').onclick=()=>setPracBpm(-5);$('faster').onclick=()=>setPracBpm(5);
updateAct();
const sheet=$('sheet');
$('gear').onclick=()=>{sheet.classList.add('open');$('close').focus()};
$('close').onclick=()=>sheet.classList.remove('open');
sheet.onclick=e=>{if(e.target===sheet)sheet.classList.remove('open')};
document.addEventListener('keydown',e=>{if(e.key==='Escape')sheet.classList.remove('open')});
document.querySelectorAll('[name=st]').forEach(r=>{r.checked=r.value===set.style;r.onchange=()=>{set.style=r.value;save()}});
const bind=(id,k,fn)=>{const el=$(id);if(el.type==='checkbox'){el.checked=set[k];el.onchange=()=>{set[k]=el.checked;save();fn&&fn()}}else{el.value=set[k];el.oninput=()=>{set[k]=+el.value;save();fn&&fn()}}};
bind('vol','vol',()=>{if(master)master.gain.value=set.vol});
bind('sens','sens',()=>{if(det)det.sens=set.sens});
bind('off','off',()=>$('offv').textContent=set.off);$('offv').textContent=set.off;
bind('phones','phones');bind('lock','lock');bind('dyn','dyn');
document.querySelectorAll('.pick').forEach(inp=>inp.onchange=async()=>{
  const f=inp.files[0];if(!f)return;inp.value='';
  if(state!=='idle')stop();
  sheet.classList.remove('open');$('err').classList.remove('show');$('stxt').textContent='Leser opptaket …';
  try{await initAudio();const ab=await f.arrayBuffer();fileBuf=await new Promise((res,rej)=>ctx.decodeAudioData(ab,res,rej))}
  catch(e){fileBuf=null;showErr('Klarte ikke å lese lydfilen. Prøv en MP3 eller WAV.');return}
  mode='file';fileName=f.name.replace(/\.[^.]+$/,'').slice(0,40);start();
});
}
// Avspillingsknappen i snarveislinjen styrer den fanen som er åpen
{
  const b=document.body,spill=document.getElementById('dspill');
  const knapp=()=>document.getElementById(b.classList.contains('vloop')?'lgo':b.classList.contains('vana')?'ago':'bgo');
  const vis=()=>{const paa=['bxon','lpon','apon'].some(k=>b.classList.contains(k));spill.classList.toggle('paa',paa);spill.setAttribute('aria-label',paa?'Stopp':'Spill')};
  spill.onclick=()=>knapp().click();
  new MutationObserver(vis).observe(b,{attributes:true,attributeFilter:['class']});vis();
  // En skjult knapp (annen fane, eller mobil) teller som ute av syne
  const synlig=new Set(),io=new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?synlig.add(e.target):synlig.delete(e.target);spill.classList.toggle('vis',!synlig.size)},{rootMargin:'-90px 0px 0px'});
  for(const id of ['bgo','lgo','ago'])io.observe(document.getElementById(id));
}
