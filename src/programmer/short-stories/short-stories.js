// Novellene, spørsmålene og tidene ligger i stories.json. Lyden ligger i lyd/ (f/m = amerikansk kvinne/mann, bf/bm = britisk kvinne/mann).
{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get(k,d){try{return localStorage.getItem(k)??d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const PLAY='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 1l15 9-15 9z" fill="currentColor"/></svg>',PAUSE='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 1h5v18H3zM12 1h5v18h-5z" fill="currentColor"/></svg>';
let S=[],cur=null,view='home',filter='all',els=[],active=-1,seek=null;
let tk=null; // oppgavene: {ep, ans:[], guess, step:'q'|'guess'|'end'}
const au=$('au');
let voice=store.get('js-voice','f');if(!['f','m','bf','bm'].includes(voice))voice='f';$('voice').value=voice;
if([...$('speed').options].some(o=>o.value===store.get('js-speed','1')))$('speed').value=store.get('js-speed','1');
const fmt=t=>{t=Math.max(0,Math.round(t));return (t/60|0)+':'+String(t%60).padStart(2,'0')};
const cover=s=>`<img class="omslag" src="bilder/${s.id}-cover.${s.art?'webp':'svg'}" alt="" width="480" height="720" loading="lazy">`;
const mins=s=>Math.round(s.dur[voice]/60);

/* Hvilken del av lyden som kan spilles nå */
function range(){
 const T=cur.times[voice],D=cur.dur[voice];
 if(view!=='task'||tk.step==='end')return [0,D];
 const e=cur.tasks[tk.ep];return [e.from===1?0:T[e.from],e.to+1<T.length?T[e.to+1]:D];
}

/* Forsiden */
const prog=s=>{try{return JSON.parse(store.get('js-task-'+s.id,'null'))}catch(e){return null}};
function shelf(){
 $('grid').innerHTML=S.filter(s=>filter==='all'||s.cat===filter).map(s=>`<button type="button" class="bok" data-s="${s.slug}">${cover(s)}<b>${esc(s.title)}</b><small>${s.words} words, ${mins(s)} min</small>${s.tasks?`<span class="merke">${s.tasks.length} questions</span>`:''}</button>`).join('');
}
function show(v){view=v;for(const [id,n] of [['home','home'],['reader','read'],['task','task']])$(id).hidden=n!==v;$('alle').setAttribute('aria-pressed',v==='home');
 const p=v==='read'||v==='task'&&tk.step!=='end';$('player').hidden=!p;document.body.classList.toggle('spiller-paa',p)}
function setStory(s){if(cur===s)return;au.pause();cur=s;active=-1;load(0)}
function load(t){seek=t;au.src=`lyd/${cur.id}-${voice}.mp3`;au.defaultPlaybackRate=au.playbackRate=+$('speed').value}

/* Lese */
const isHead=p=>p.split(' ').length<=4&&!/[.!?,”"’:;]$/.test(p);
function open(s){
 setStory(s);show('read');
 const n=s.paras.length,a=Math.round(n*.33),b=Math.round(n*.66),nx=S[(S.indexOf(s)+1)%S.length];
 $('reader').innerHTML=`<div class="hode">${cover(s)}<div><h1>${esc(s.title)}</h1><p class="dus">${s.words} words, ${mins(s)} min to listen</p>
 <div class="acts"><button type="button" class="go" data-play>Listen</button>${s.tasks?`<button type="button" data-s="task-${s.slug}">Listen and answer</button>`:''}</div>
 <label class="folg"><input type="checkbox" id="follow" checked> Scroll with the voice</label></div></div>`+
 s.paras.map((p,i)=>(i===a&&s.art&&n>8?`<img class="scene" src="bilder/${s.id}-scene.webp" alt="" loading="lazy">`:'')+(i===b&&n>8?`<p class="sitat">${esc(s.quote)}</p>`:'')+
  (isHead(p)?`<h2 data-i="${i+1}">${esc(p)}</h2>`:`<p data-i="${i+1}">${esc(p)}</p>`)).join('')+
 `<button type="button" class="neste-h" data-s="${nx.slug}">${cover(nx)}<span><small>Next story</small><b>${esc(nx.title)}</b></span></button>`;
 els=[...$('reader').querySelectorAll('[data-i]')];active=-1;scrollTo(0,0);sync();tick();
}

/* Lytte og svare */
const save=()=>store.set('js-task-'+cur.id,JSON.stringify(tk));
function openTask(s){setStory(s);au.pause();tk=prog(s)||{ep:0,ans:[],guess:null,step:'q'};task();if(tk.step!=='end')start();scrollTo(0,0)}
function task(){
 const s=cur,n=s.tasks.length;show('task');els=[];active=-1;
 const steps=`<div class="steps" aria-hidden="true">${s.tasks.map((e,i)=>`<span class="${tk.step==='end'||i<tk.ep?'on':i===tk.ep?'her':''}"></span>`).join('')}</div>`;
 if(tk.step==='end'){au.pause();
  $('task').innerHTML=`<h1>${esc(s.title)}</h1>${steps}<p>You have heard the whole story.</p><p class="tall">${tk.ans.filter((a,i)=>a===s.tasks[i].a).length} of ${n} right</p><div class="linje"><button type="button" class="go" data-s="${s.slug}">Read the whole story</button><button type="button" id="again">Start again</button></div>`;return}
 const e=s.tasks[tk.ep],a=tk.ans[tk.ep],done=a!=null,g=tk.step==='guess',Q=g?e.p:e,fasit=done&&!g;
 let h=`<h1>${esc(s.title)}</h1>${steps}<p class="dus">Part ${tk.ep+1} of ${n}</p>`;
 if(!g)h+=`<p style="margin-top:14px"><button type="button" class="go" data-play>Listen</button></p>`;
 const f=tk.ep&&s.tasks[tk.ep-1].p;
 if(f&&tk.guess!=null&&fasit)h+=`<p class="gjett" style="margin-top:18px">Your guess: ${esc(f.o[tk.guess])}<br>${tk.guess===f.a?'You guessed right.':'What really happened: '+esc(f.o[f.a])}</p>`;
 h+=`<h2 class="q">${esc(Q.q)}</h2><div class="opts">`+Q.o.map((o,i)=>{const r=fasit&&i===e.a,w=fasit&&!r&&i===a;return `<button type="button" class="opt ${r?'right':w?'wrong':''}" data-o="${i}" ${fasit?'disabled':''}><i>${r?'✓':w?'✗':'ABCD'[i]}</i><span>${esc(o)}</span></button>`}).join('')+'</div>';
 if(g)h+='<p class="fb">Choose what you think. Then listen to find out.</p>';
 if(fasit)h+=`<p class="fb ${a===e.a?'r':'w'}" role="status">${a===e.a?'Correct.':'Not quite. The right answer is marked with ✓.'}</p><p><button type="button" class="go" id="next">${e.p?'What happens next?':tk.ep+1<n?'Next part':'See your result'}</button></p><h2>Read what you heard</h2>`+s.paras.slice(e.from-1,e.to).map((p,i)=>`<p data-i="${e.from+i}">${esc(p)}</p>`).join('');
 $('task').innerHTML=h;els=[...$('task').querySelectorAll('[data-i]')];sync();
}
function start(){const [a]=range();if(au.readyState)au.currentTime=a;else seek=a;tick()}
$('task').addEventListener('click',e=>{
 const o=e.target.closest('.opt'),n=cur.tasks.length;
 if(o){if(tk.step==='guess'){tk.guess=+o.dataset.o;tk.step='q';tk.ep++;save();task();start();scrollTo(0,0)}else{tk.ans[tk.ep]=+o.dataset.o;save();task();$('next').scrollIntoView({block:'center'})}return}
 if(e.target.closest('#next')){au.pause();if(cur.tasks[tk.ep].p)tk.step='guess';else if(tk.ep+1<n)tk.ep++;else tk.step='end';save();task();if(tk.step==='q')start();scrollTo(0,0)}
 if(e.target.closest('#again')){tk={ep:0,ans:[],guess:null,step:'q'};save();task();start()}
});

/* Lyd */
function play(){const [a,b]=range();
 if(au.readyState){if(au.currentTime<a-.2||au.currentTime>=b-.15)au.currentTime=a}
 au.play().catch(()=>{})}
const toggle=()=>au.paused?play():au.pause();
function sync(){const on=!au.paused;$('play').innerHTML=on?PAUSE:PLAY;$('play').setAttribute('aria-label',on?'Pause':'Play');document.querySelectorAll('[data-play]').forEach(b=>b.textContent=on?'Pause':'Listen')}
function tick(){
 if(!cur||view==='home')return;
 const [a,b]=range();let now=au.readyState?au.currentTime:seek??0;
 if(view==='task'&&!au.paused&&now>=b-.05){au.pause();au.currentTime=now=b}
 const t=Math.min(Math.max(now-a,0),b-a);
 $('cur').textContent=fmt(t);$('dur').textContent=fmt(b-a);$('bar').value=t/(b-a)*100;
 const T=cur.times[voice];let i=0;while(i+1<T.length&&T[i+1]<=now+.05)i++;
 if(i===active)return;active=i;for(const e of els)e.classList.toggle('naa',+e.dataset.i===i&&now>0);
 const el=els.find(e=>+e.dataset.i===i);
 if(el&&view==='read'&&!au.paused&&$('follow').checked){const r=el.getBoundingClientRect();if(r.top<40||r.bottom>innerHeight-180)el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
}
au.addEventListener('loadedmetadata',()=>{if(seek!=null){au.currentTime=seek;seek=null}tick()});
au.addEventListener('timeupdate',tick);au.addEventListener('seeked',tick);
for(const n of ['play','pause','emptied','ended'])au.addEventListener(n,sync);
$('play').onclick=toggle;
$('rew').onclick=()=>{au.currentTime=Math.max(range()[0],au.currentTime-10)};
$('fwd').onclick=()=>{au.currentTime=Math.min(range()[1],au.currentTime+10)};
$('bar').oninput=e=>{const [a,b]=range();au.currentTime=a+e.target.value/100*(b-a)};
$('speed').onchange=e=>{au.playbackRate=+e.target.value;store.set('js-speed',e.target.value)};
$('voice').onchange=e=>{ // samme avsnitt i den andre stemmen
 const on=!au.paused,T=cur.times[voice],t=au.readyState?au.currentTime:seek??0;let i=0;while(i+1<T.length&&T[i+1]<=t+.05)i++;
 voice=e.target.value;store.set('js-voice',voice);active=-1;load(t?cur.times[voice][i]:0);if(on)au.play().catch(()=>{});tick()};

/* Knapper og adresser */
document.addEventListener('click',e=>{
 if(e.target.closest('[data-play]'))return toggle();
 const s=e.target.closest('[data-s]');if(s){location.hash=s.dataset.s;return}
 const p=e.target.closest('#innhold p[data-i],#innhold h2[data-i]');if(p){const t=cur.times[voice][+p.dataset.i]||0;if(au.readyState)au.currentTime=t;else seek=t;au.play().catch(()=>{})}
});
$('alle').onclick=()=>{location.hash=''};
$('filters').onclick=e=>{const b=e.target.closest('button');if(!b)return;filter=b.dataset.f;for(const x of $('filters').children)x.setAttribute('aria-pressed',x===b);shelf()};
document.addEventListener('keydown',e=>{if(e.code==='Space'&&view!=='home'&&!$('player').hidden&&!/INPUT|SELECT|BUTTON/.test(e.target.tagName)){e.preventDefault();toggle()}});
function route(){const h=decodeURIComponent(location.hash.slice(1)),t=h.startsWith('task-')&&S.find(s=>s.tasks&&'task-'+s.slug===h),s=S.find(s=>s.slug===h);
 if(t)openTask(t);else if(s)open(s);else{au.pause();show('home');shelf()}}
addEventListener('hashchange',route);
fetch('stories.json').then(r=>r.json()).then(d=>{S=d;route()}).catch(()=>{$('grid').innerHTML='<p>The stories could not be loaded. Try to reload the page.</p>'});
}
