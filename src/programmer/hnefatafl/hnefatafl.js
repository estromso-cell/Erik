{
const M=Motor(),{N,n,navn}=M,$=i=>document.getElementById(i),q=s=>'abcdefg'.indexOf(s[0])+(7-+s[1])*7,tr=(a,b)=>q(a)*N+q(b);
/* ---------- tegninger ---------- */
const defs=`<defs><radialGradient id="gl" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#8cc4ff"/><stop offset=".45" stop-color="#2d74de"/><stop offset="1" stop-color="#0e2f78"/></radialGradient><linearGradient id="be" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8e6"/><stop offset="1" stop-color="#d3b98a"/></linearGradient></defs>`;
const bein='M30 14H42L50 25L58 14H70L86 30V70L70 86H30L14 70V30Z';
const FIG={
1:`<path d="${bein}" transform="translate(3 6)" fill="#1c0d05" opacity=".6"/><path d="${bein}" fill="url(#be)" stroke="#6d5128" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="55" r="17" fill="none" stroke="#6d5128" stroke-width="4"/><circle cx="50" cy="55" r="5" fill="#6d5128"/>`,
2:`<circle cx="53" cy="56" r="33" fill="#1c0d05" opacity=".6"/><circle cx="50" cy="50" r="33" fill="url(#gl)" stroke="#cfe4ff" stroke-width="2.5"/><path d="M27 60q12 12 24 2t22-4" fill="none" stroke="#eaf4ff" stroke-width="4" stroke-linecap="round"/><ellipse cx="39" cy="34" rx="9" ry="5.5" fill="#fff" opacity=".75" transform="rotate(-32 39 34)"/>`,
3:`<circle cx="53" cy="57" r="43" fill="#1c0d05" opacity=".6"/><circle cx="50" cy="50" r="43" fill="url(#gl)" stroke="#fff" stroke-width="4"/><path d="M14 56q9 13 18 5t18 6 18-5 18-6" fill="none" stroke="#eaf4ff" stroke-width="4" stroke-linecap="round" transform="translate(0 14)"/>${[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*Math.PI*.4;return`<circle cx="${(50+19*Math.cos(a)).toFixed(1)}" cy="${(45+19*Math.sin(a)).toFixed(1)}" r="8.5" fill="#fff" stroke="#9db9dd" stroke-width="1.5"/>`}).join('')}`};
const fig=p=>`<svg viewBox="0 0 100 100">${FIG[p]}</svg>`;
{const c=700*.052,w=(700-2*c)/7;$("fyll").innerHTML=defs;let h=`<rect width="700" height="700" rx="10" fill="#4a2814"/><g fill="none" stroke="#c99255" stroke-width="3">`;
 const ant=26,st=700/ant;for(let i=0;i<ant;i++)for(const y of[c/2,700-c/2])h+=`<ellipse cx="${(i+.5)*st}" cy="${y}" rx="${st*.68}" ry="10"/><ellipse cx="${y}" cy="${(i+.5)*st}" rx="10" ry="${st*.68}"/>`;
 h+='</g>';
 for(let s=0;s<49;s++){const x=c+(s%7)*w,y=c+(s/7|0)*w,sp=M.hj.includes(s)||s===24;h+=`<rect x="${x+1.5}" y="${y+1.5}" width="${w-3}" height="${w-3}" rx="4" fill="${sp?'#341a0b':(s+(s/7|0))%2?'#8a5630':'#935e36'}"/>`;
  h+=`<path d="M${x+4} ${y+18+s*7%26}q${w/2} ${s%3*6-6} ${w-8} 0M${x+4} ${y+56+s*5%24}q${w/2} ${6-s%4*4} ${w-8} 2" fill="none" stroke="#6b3f20" stroke-width="2" opacity="${sp?0:.55}"/>`;
  const X=x+w/2,Y=y+w/2;h+=sp?`<g fill="none" stroke="#d9a566" stroke-width="3"><circle cx="${X}" cy="${Y}" r="37"/><circle cx="${X}" cy="${Y}" r="27"/><path d="M${X-27} ${Y}Q${X} ${Y} ${X} ${Y-27}Q${X} ${Y} ${X+27} ${Y}Q${X} ${Y} ${X} ${Y+27}Q${X} ${Y} ${X-27} ${Y}Z"/></g>`:`<circle cx="${X}" cy="${Y}" r="6" fill="#2a1508"/>`}
 $('ramme').innerHTML=h}

/* ---------- brett ---------- */
const ruter=[];$('ruter').innerHTML=Array.from({length:49},(_,s)=>`<button data-s="${s}" tabindex="${s===24?0:-1}"></button>`).join('');ruter.push(...$('ruter').children);
const el={};let vist=new Uint8Array(49);
const sett=(e,s)=>e.style.transform=`translate(${s%7*100}%,${(s/7|0)*100}%)`;
function lagBrikke(p,s){const e=document.createElement('div');e.className='br';e.innerHTML=fig(p);sett(e,s);$('lag').append(e);el[s]=e}
function visBrett(b,m){ // m gitt: flytt brikken synlig, ellers tegn om det som er ulikt
 if(m!=null){const f=m/49|0,t=m%49;if(el[f]&&!el[t]){const e=el[f];delete el[f];el[t]=e;sett(e,t);vist[t]=vist[f];vist[f]=0}}
 for(let s=0;s<49;s++)if(vist[s]!==b[s]){if(el[s]){const e=el[s];delete el[s];e.classList.add('ut');setTimeout(()=>e.remove(),450)}if(b[s])lagBrikke(b[s],s)}
 vist=Uint8Array.from(b)}
const BN=['tom','angriper','forsvarer','kongen'];

/* ---------- tilstand ---------- */
const LAGER='hnefatafl-v1';
const OPPG=[{"s":2,"k":2,"b":"0010000000100020000000120011200300000000000001000"},{"s":1,"k":2,"b":"0001000000010000020301120001200000000001100000000"},{"s":2,"k":2,"b":"0010200000100000020000000000100300100000010010000"},{"s":1,"k":2,"b":"0001000001000000020000120021103001001000000001000"},{"s":2,"k":2,"b":"0001000000000013000010020010100020000010100000000"},{"s":2,"k":2,"b":"0001000000100000000010020002010030110001000000000"},{"s":1,"k":2,"b":"0001000001200000300011120010000200001100000000000"},{"s":2,"k":3,"b":"0000010000000000002001000000002300101000100010000"},{"s":2,"k":3,"b":"0000000001000100000031100000000000010000010022200"},{"s":1,"k":3,"b":"0000100000000000023010100000002000100011100000000"},{"s":2,"k":3,"b":"0001000000100000030012020210100000000010100000000"},{"s":1,"k":3,"b":"0001000000001000012002020210001030100010000000000"}];
const brettav=s=>Uint8Array.from(s,c=>+c);
const L=t=>brettav(t.replace(/\s/g,'').replace(/\./g,0).replace(/A/g,1).replace(/D/g,2).replace(/K/g,3));
const LEKSJON=[
 {t:'Slik flytter brikkene',f:'Alle brikker, også kongen, går rett fram, bakover eller til siden, så langt veien er åpen. Flytt den blå brikken til ruten med gul ramme.',b:L('....... ....... ....A.. ....... ....... .D..... .......'),s:2,maal:q('f2'),mål:(m)=>m%49===q('f2'),ok:'Bare kongen kan stoppe på de fem utskårne rutene. Andre brikker kan passere tronen i midten når den er tom.'},
 {t:'Slik fanger du',f:'Klem en motstander mellom to av dine egne, vannrett eller loddrett. Fang beinbrikken.',b:L('...D... ....... ....AD. ....... ....... ....... .......'),s:2,mål:(m,t)=>t.length,ok:'Det er alltid den som flytter, som fanger. Kongen kan også hjelpe til.'},
 {t:'Trygt å gå imellom',f:'Du blir ikke tatt når du selv flytter inn mellom to motstandere. Sett den blå brikken mellom de to beinbrikkene.',b:L('....... ....... ....A.A ....... ....... .....D. .......'),s:2,maal:q('f5'),mål:m=>m%49===q('f5'),ok:'Brikken står trygt, men motstanderen kan flytte unna og klemme senere.'},
 {t:'Hjørnet hjelper til',f:'Et hjørne teller som en motstander for alle. Fang beinbrikken mot hjørnet.',b:L('.A..... ....... ....... ....... ..D.... ....... .......'),s:2,mål:(m,t)=>t.length,ok:'Den tomme tronen virker på samme måte mot vanlige brikker. Brettkanten gjør det ikke.'},
 {t:'Slik vinner kongen',f:'Kongen vinner når han når et av de fire hjørnene. Før ham dit på to trekk.',b:L('....A.. ....... ....... .A..K.. ....... ...A... .......'),s:2,fri:2,mål:(m,t,b)=>M.erHj[b.indexOf(3)],ok:'Har kongen åpen vei til to hjørner samtidig, rekker angriperne bare å stenge den ene.'},
 {t:'Slik fanges kongen',f:'Nå er du angriper. Ute på brettet tas kongen som alle andre: mellom to angripere.',b:L('...A... ....... .AK.... ....... ....... ....... .......'),s:1,mål:(m,t)=>t.length,ok:'Angriperne vinner også hvis de slår en tett ring rundt kongen og alle forsvarerne.'},
 {t:'Kongen på tronen',f:'På tronen er kongen sterkere. Der må han omringes på alle fire sider. Fullfør ringen.',b:L('....... ....... ...A... ..AKA.. A...... ....... .......'),s:1,mål:(m,t)=>t.length,ok:'Nå kan du reglene. Angriperne begynner alltid, og den som lager samme stilling for tredje gang, taper.'}];
let fane='spill',valgt=-1,opptatt=false,jobb=0,visI=0,timer=0;
const T={trekk:[],side:2,niva:1,lost:[],trusler:true,opp:0,leks:0};
let ny=true,G,O,U; // parti, oppgave, undervisning

/* ---------- datamaskinen ---------- */
let W=null;const vent=new Map();let teller=0;
function regn(d){const b=Uint8Array.from(d.b);
 if(d.op==='velg')return M_.velg(b,d.s,d.niva,new Map(d.h),1100);
 const ok=M_.holder(b,d.s,d.m,d.k),t=M_.flytt(b,d.m);const sl=M_.slutt(b,d.m,t,d.s,0);if(sl)return{ok,svar:null};
 const sv=M_.alle(b,3-d.s);let best=sv[0],bv=-9;
 for(const q of sv){const t2=M_.flytt(b,q),u=M_.slutt(b,q,t2,3-d.s,0);let v;
  if(u)v=u.vinner===d.s?-5:9;else{v=0;if(ok){for(let k=1;k<d.k-1;k++)if(M_.tvinger(b,d.s,k)){v=-d.k+k;break}}else if(!M_.tvinger(b,d.s,d.k-1))v=5;v+=t2.length*.5}
  M_.angre(b,q,t2);if(v>bv){bv=v;best=q}}
 return{ok,svar:best}}
const M_=M;
try{W=new Worker(URL.createObjectURL(new Blob([Motor.toString()+';const M_=Motor();'+regn.toString()+';onmessage=e=>postMessage({id:e.data.id,r:regn(e.data)})'],{type:'text/javascript'})));W.onmessage=e=>{const f=vent.get(e.data.id);vent.delete(e.data.id);f&&f[0](e.data.r)};W.onerror=()=>{W=null;for(const[,f]of vent)f[0](regn(f[1]));vent.clear()}}catch{W=null}
const spor=d=>new Promise(r=>{d.id=++teller;if(W){vent.set(d.id,[r,d]);W.postMessage(d)}else setTimeout(()=>r(regn(d)),30)});
const pause=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- parti ---------- */
function byggParti(){G={st:[{b:M.start(),s:1}],ant:new Map(),slutt:null};G.ant.set(M.nokkel(G.st[0].b,1),1);for(const m of T.trekk)leggTil(m);visI=G.st.length-1}
function leggTil(m){const x=G.st.at(-1),b=x.b.slice(),t=M.flytt(b,m),k=M.nokkel(b,3-x.s),a=(G.ant.get(k)||0)+1;G.ant.set(k,a);G.st.push({b,s:3-x.s,m,t,a});G.slutt=M.slutt(b,m,t,x.s,a)}
function lagre(){try{localStorage.setItem(LAGER,JSON.stringify(T))}catch{}}
function nyttParti(side,niva){T.trekk=[];T.side=side;T.niva=niva;stopp();byggParti();lagre();oppdater();maskin()}
function stopp(){jobb++;opptatt=false;clearInterval(timer);timer=0;valgt=-1}
async function maskin(){const x=G.st.at(-1);if(G.slutt||x.s===T.side)return;const j=++jobb;opptatt=true;tekst();
 const [m]=await Promise.all([spor({op:'velg',b:[...x.b],s:x.s,niva:T.niva,h:[...G.ant]}),pause(550)]);
 if(j!==jobb)return;opptatt=false;gjor(m)}
function gjor(m){T.trekk.push(m);leggTil(m);const foer=visI;visI=G.st.length-1;lagre();oppdater(fane==='spill'&&foer===visI-1?m:null);maskin()}
function kutt(i){T.trekk=T.trekk.slice(0,i);stopp();byggParti();lagre();oppdater();maskin()}

/* ---------- oppgaver og opplæring ---------- */
function startOpp(i){stopp();T.opp=i;const o=OPPG[i];O={b:brettav(o.b),s:o.s,k:o.k,tilst:'',m:null};lagre();oppdater()}
async function oppTrekk(m){const o=OPPG[T.opp],j=++jobb,b0=[...O.b];opptatt=true;const t=M.flytt(O.b,m),sl=M.slutt(O.b,m,t,o.s,0);O.m=m;oppdater(m);
 if(sl&&sl.vinner===o.s){opptatt=false;O.tilst='lost';if(!T.lost.includes(T.opp))T.lost.push(T.opp);lagre();return oppdater()}
 const [r]=await Promise.all([spor({op:'oppg',b:b0,s:o.s,m,k:O.k}),pause(500)]);if(j!==jobb)return;
 opptatt=false;O.k--;if(r.svar!=null){M.flytt(O.b,r.svar);O.m=r.svar}if(!r.ok)O.tilst='feil';oppdater(r.svar)}
function startLeks(i){stopp();T.leks=i;U={b:LEKSJON[i].b.slice(),tilst:'',m:null,brukt:0};lagre();oppdater()}
function leksTrekk(m){const l=LEKSJON[T.leks],t=M.flytt(U.b,m);U.m=m;U.brukt++;
 if(l.mål(m,t,U.b)){U.tilst='ok';return oppdater(m)}
 if(U.brukt<(l.fri||1)){U.tilst='';return oppdater(m)}
 U.tilst='feil';opptatt=true;const j=++jobb;oppdater(m);setTimeout(()=>{if(j!==jobb)return;opptatt=false;U.b=l.b.slice();U.m=null;U.brukt=0;oppdater()},900)}

/* ---------- visning ---------- */
function naa(){ // brettet som vises nå, og om spilleren kan flytte
 if(fane==='spill'){const x=G.st[visI];return{b:x.b,s:x.s,m:x.m,kan:visI===G.st.length-1&&!G.slutt&&x.s===T.side&&!opptatt,min:T.side}}
 if(fane==='oppgaver')return{b:O.b,s:O.s,m:O.m,kan:!O.tilst&&!opptatt,min:O.s};
 const l=LEKSJON[T.leks];return{b:U.b,s:l.s,m:U.m,kan:U.tilst!=='ok'&&!opptatt,min:l.s,maal:l.maal}}
function merk(){const x=naa(),lov=new Set(),fare=new Set(),b=x.b.slice();
 if(valgt>=0)for(const t of M.trekkFra(b,valgt)){lov.add(t);if(T.trusler&&fane!=='reglene'){const m=valgt*49+t,tt=M.flytt(b,m);if(!(b[t]===3&&M.erHj[t])&&M.truet(b,x.s).includes(t))fare.add(t);M.angre(b,m,tt)}}
 const tru=new Set(T.trusler&&x.kan&&fane!=='reglene'?M.truet(b,x.min):[]),vei=new Set(T.trusler&&fane!=='reglene'?M.apne(b):[]);
 ruter.forEach((r,s)=>{r.className=[s===valgt&&'valgt',lov.has(s)&&'kan',fare.has(s)&&'fare',tru.has(s)&&!lov.size&&'truet',vei.has(s)&&'vei',x.m!=null&&(s===x.m%49||s===(x.m/49|0))&&'sist',x.maal===s&&!U.tilst&&'maalrute'].filter(Boolean).join(' ');
  const sp=s===24?', tronen':M.erHj[s]?', hjørne':'';
  r.setAttribute('aria-label',navn(s)+sp+': '+BN[x.b[s]]+(s===valgt?', valgt':'')+(lov.has(s)?', kan flytte hit':'')+(fare.has(s)?', kan bli tatt her':'')+(tru.has(s)?', truet':''))})}
const si=(a,b)=>{$('status').innerHTML=`<span>${a}</span>${b?`<small>${b}</small>`:''}`};
const tall=['null','ett','to','tre'];
function tekst(){
 if(fane==='spill'){const x=G.st[visI],u=G.slutt;
  if(visI<G.st.length-1)return si(`Trekk ${visI} av ${G.st.length-1}`,x.m!=null?`${x.s===1?'Forsvarerne':'Angriperne'} flyttet ${navn(x.m/49|0)} til ${navn(x.m%49)}${x.t.length?' og fanget '+x.t.length:''}.`:'Startstillingen.');
  if(u){const v=u.vinner===T.side,g={hjorne:'Kongen nådde hjørnet.',konge:'Kongen ble fanget.',ring:'Angriperne slo en tett ring rundt kongen og alle forsvarerne.',gjentak:'Samme stilling oppsto for tredje gang. Den som gjentar, taper.',last:'Motparten hadde ingen lovlige trekk.'}[u.grunn];return si(v?'Du vant!':'Datamaskinen vant',g)}
  if(opptatt||x.s!==T.side)return si('Datamaskinen tenker',T.trekk.length?'':'Angriperne begynner.');
  const k=x.b.indexOf(3);let h=T.side===2?'Få kongen til et hjørne.':'Fang kongen før han når et hjørne.';
  if(x.a>=2)h='Denne stillingen har vært her to ganger. Den som lager den en tredje gang, taper.';
  else if(T.trusler){if(T.side===1&&M.apne(x.b).length)h='Kongen har åpen vei til et hjørne. Steng den, eller ta ham!';else if(T.side===2&&M.apne(x.b).length)h='Kongen har åpen vei!';else if(T.side===2&&M.truet(x.b.slice(),2).includes(k))h='Kongen er truet!'}
  return si('Din tur',h)}
 if(fane==='oppgaver'){const o=OPPG[T.opp];
  if(O.tilst==='lost')return si('Løst!',T.lost.length===OPPG.length?'Du har løst alle oppgavene.':`${T.lost.length} av ${OPPG.length} oppgaver er løst.`);
  if(O.tilst==='feil')return si('Det holder ikke','Motstanderen fant et svar. Start oppgaven på nytt.');
  return si(o.s===2?'Få kongen ut':'Fang kongen',opptatt?'Motstanderen svarer.':`Du spiller ${o.s===2?'de blå':'beinbrikkene'} og har ${tall[O.k]} trekk${O.k<o.k?' igjen':''}. Motstanderen svarer så godt det går.`)}
 const l=LEKSJON[T.leks];si(U.tilst==='ok'?'Riktig!':U.tilst==='feil'?'Ikke helt, prøv igjen':l.t)}
function oppdater(m){
 const x=naa();if(valgt>=0&&(!x.kan||M.side(x.b[valgt])!==x.s))valgt=-1;
 visBrett(x.b,m);merk();tekst();
 if(fane==='spill'){const e=G.st.length-1;
  $('tatt').innerHTML=`<span>Angripere: ${x.b.filter(p=>p===1).length} av 8</span><span>Forsvarere: ${x.b.filter(p=>p===2).length} av 4</span>`;
  $('tid').max=e;$('tid').value=visI;$('tid').disabled=!e;$('tid').setAttribute('aria-valuetext',`Trekk ${visI} av ${e}`);$('bak').disabled=visI===0;$('fram').disabled=visI===e;
  $('angre').disabled=!T.trekk.some((_,i)=>G.st[i].s===T.side);$('igjen').hidden=!G.slutt;$('spillav').disabled=!e;$('spillav').textContent=timer?'Stopp':'Se partiet på nytt';$('herfra').hidden=visI===e}
 if(fane==='oppgaver'){$('velgere').innerHTML=OPPG.map((o,i)=>`<button data-i="${i}" ${i===T.opp?'aria-current="true"':''} aria-label="Oppgave ${i+1}, ${o.k} trekk${T.lost.includes(i)?', løst':''}">${i+1}<span>${T.lost.includes(i)?'✓ løst':o.k+' trekk'}</span></button>`).join('');$('neste').hidden=O.tilst!=='lost'}
 if(fane==='reglene'){const l=LEKSJON[T.leks],ok=U.tilst==='ok',sist=T.leks===LEKSJON.length-1;$('steg').innerHTML=LEKSJON.map((_,i)=>`<i class="${i<T.leks||i===T.leks&&ok?'ok':''}"></i>`).join('');$('forklar2').textContent=ok?l.ok:l.f;$('forrige').disabled=!T.leks;$('videre').textContent=sist?'Spill et parti':ok?'Videre':'Hopp over'}}
function visFane(){const h=location.hash.slice(1);fane=['spill','oppgaver','reglene','historien'].includes(h)?h:ny?'reglene':'spill';
 const hi=fane==='historien';$('bord').hidden=hi;$('historie').hidden=!hi;
 document.querySelectorAll('.faner a').forEach(a=>a.hash==='#'+fane?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 $('p-spill').hidden=$('nytt').hidden=fane!=='spill';$('p-opp').hidden=fane!=='oppgaver';$('p-laer').hidden=fane!=='reglene';$('trusler').closest('div').hidden=fane==='reglene';
 stopp();if(hi)return;if(fane==='oppgaver'){return startOpp(T.opp)}if(fane==='reglene')return startLeks(T.leks);visI=G.st.length-1;oppdater();maskin()}

/* ---------- inndata ---------- */
function trykk(s){const x=naa();if(!x.kan)return;
 if(valgt>=0&&M.trekkFra(x.b,valgt).includes(s)){const m=valgt*49+s;valgt=-1;return fane==='spill'?gjor(m):fane==='oppgaver'?oppTrekk(m):leksTrekk(m)}
 valgt=valgt!==s&&x.b[s]&&M.side(x.b[s])===x.s?s:-1;merk()}
$('ruter').addEventListener('click',e=>{const r=e.target.closest('button');if(r){fokus(+r.dataset.s,false);trykk(+r.dataset.s)}});
function fokus(s,f=true){ruter.forEach((r,i)=>r.tabIndex=i===s?0:-1);if(f)ruter[s].focus()}
$('ruter').addEventListener('keydown',e=>{const s=ruter.indexOf(document.activeElement),d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(e.key==='Escape'){valgt=-1;merk()}if(!d||s<0)return;e.preventDefault();const r=(s/7|0)+d[0],c=s%7+d[1];if(r>=0&&c>=0&&r<7&&c<7)fokus(r*7+c)});
$('tilnytt').onclick=e=>{e.preventDefault();$('nytt').scrollIntoView({behavior:'smooth',block:'center'})};
$('angre').onclick=()=>{let i=T.trekk.length-1;while(i>=0&&G.st[i].s!==T.side)i--;if(i>=0)kutt(i)};
const gaa=i=>{valgt=-1;const f=visI;visI=Math.max(0,Math.min(G.st.length-1,i));oppdater(visI===f+1?G.st[visI].m:null)};
$('tid').oninput=e=>{clearInterval(timer);timer=0;gaa(+e.target.value)};$('bak').onclick=()=>gaa(visI-1);$('fram').onclick=()=>gaa(visI+1);
$('spillav').onclick=()=>{if(timer){clearInterval(timer);timer=0;return oppdater()}if(visI===G.st.length-1)gaa(0);timer=setInterval(()=>{if(visI>=G.st.length-1){clearInterval(timer);timer=0;return oppdater()}gaa(visI+1)},850);oppdater()};
$('herfra').onclick=()=>kutt(visI);
$('igjen').onclick=()=>{$('s'+(3-T.side)).checked=true;nyttParti(3-T.side,T.niva)};
$('nytt').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);nyttParti(+f.get('side'),+f.get('niva'));if(innerWidth<821)scrollTo({top:0,behavior:'smooth'})};
$('trusler').onchange=e=>{T.trusler=e.target.checked;lagre();merk();tekst()};
$('velgere').onclick=e=>{const k=e.target.closest('button');if(k)startOpp(+k.dataset.i)};
$('omigjen').onclick=()=>startOpp(T.opp);$('neste').onclick=()=>{let i=T.opp;for(let k=1;k<=OPPG.length;k++){i=(T.opp+k)%OPPG.length;if(!T.lost.includes(i))break}startOpp(i)};
$('forrige').onclick=()=>startLeks(T.leks-1);$('videre').onclick=()=>{if(T.leks<LEKSJON.length-1)startLeks(T.leks+1);else{T.leks=0;location.hash='spill'}};
addEventListener('hashchange',visFane);

/* ---------- historien ---------- */
const gr=(k,f)=>{let h='';for(let i=0;i<k*k;i++)h+=`<circle cx="${14+(i%k)*72/(k-1)}" cy="${14+(i/k|0)*72/(k-1)}" r="${f}" fill="#2a1508"/>`;return h};
$('funn').innerHTML=[
 ['Brettet fra Ballinderry','Funn',`<rect x="4" y="4" width="92" height="92" rx="8" fill="#b57a43"/>${gr(7,3.6)}<circle cx="50" cy="50" r="10" fill="none" stroke="#2a1508" stroke-width="3"/>`,'Et forseggjort trebrett fra Irland, funnet i 1932, har 7×7 hull til brikker med pinner. Da kunne spillet tåle en tur på reise. Det er slike brett denne varianten bygger på.','https://en.wikipedia.org/wiki/Tafl_games','Wikipedia om tafl-spill'],
 ['Fem mot åtte','Skriftlig kilde',`<g transform="translate(-4 8) scale(.62)">${FIG[3]}</g><g transform="translate(46 30) scale(.56)">${FIG[1]}</g>`,'Diktene om irsk brandub forteller om fem brikker mot åtte. En av de fem er høvdingen, «branán». Hvordan brikkene sto og hva som ga seier, sier diktene ikke noe sikkert om.','https://en.wikipedia.org/wiki/Tafl_games','Wikipedia om tafl-spill'],
 ['Brettet i Gokstadskipet','Funn',`<rect x="4" y="4" width="92" height="92" rx="4" fill="#8a5630"/><path d="${Array.from({length:14},(_,i)=>`M${11+i*6} 11V89M11 ${11+i*6}H89`).join('')}" stroke="#2a1508" stroke-width="1.6"/>`,'Skipsgraven i Sandefjord fra rundt år 900 inneholdt et eikebrett med rutenett på begge sider: mølle på den ene og 13×13 ruter på den andre. Den siste siden var trolig til hnefatafl.','https://spillhistorie.no/2023/08/15/spill-i-jernalder-og-vikingtid/','Spillhistorie.no'],
 ['Kongen av glass','Funn',FIG[3],'På øya Lindisfarne i England dukket det i 2019 opp en blå glassbrikke fra 700- eller 800-tallet, med fem hvite dråper på toppen. Arkeologene tror den var en konge. Den er forbilde for kongen i dette spillet.','https://digventures.com/2020/02/stunning-1200-year-old-glass-king-gaming-piece-found-on-lindisfarne/','DigVentures'],
 ['Linné og feilen fra 1811','Skriftlig kilde',`<path d="M16 8H74L86 20V92H16Z" fill="#f1e4c8"/><path d="M26 26H70M26 38H74M26 50H62" stroke="#21160a" stroke-width="4"/><path d="M26 66l10 14M36 66l-10 14M46 73h28" stroke="#21160a" stroke-width="4"/>`,'I 1732 skrev Carl von Linné ned hvordan samer spilte tablut. Den engelske oversettelsen fra 1811 hevdet at det alltid trengs fire mann for å ta kongen. Linné skrev at to som regel er nok. Feilen fulgte med inn i mange moderne regler.','https://en.wikipedia.org/wiki/Tafl_games','Wikipedia om tafl-spill'],
 ['Reglene du spiller med','Rekonstruksjon',`<g transform="translate(-4 32) scale(.38)">${FIG[1]}</g><g transform="translate(30 30) scale(.4)">${FIG[3]}</g><g transform="translate(66 32) scale(.38)">${FIG[1]}</g>`,'Dagens spillere har satt sammen 7×7-brettene, diktene og Linnés notater til regler som gir spennende partier for begge sider. Oppstillingen i kors og seieren i hjørnet er deres valg, og det finnes flere varianter.','https://aagenielsen.dk/brandubh_summary.php','Aage Nielsens tafl-sider']
].map(([t,k,s,p,u,l])=>`<article><svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg><h3>${t}</h3><p><b>${k}.</b> ${p}</p><a href="${u}">${l}</a></article>`).join('');

/* ---------- oppstart ---------- */
function boot(){let l=null;try{l=JSON.parse(localStorage.getItem(LAGER))}catch{}
 ny=!l;if(l)for(const k in T)if(typeof l[k]===typeof T[k])T[k]=l[k];
 if(!OPPG[T.opp])T.opp=0;if(!LEKSJON[T.leks])T.leks=0;try{byggParti()}catch{T.trekk=[];byggParti()}
 $('s'+T.side).checked=$('n'+T.niva).checked=true;$('trusler').checked=T.trusler;visFane()}
boot();
window.__t={get G(){return G},get O(){return O},T,LEKSJON,OPPG,M};
}
