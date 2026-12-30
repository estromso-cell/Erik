// Oppgavene. answer = nummeret på riktig svar (0–3). Teksten i opptaket ligger ikke på siden, bare lyden.
{
const TASKS=[
 {title:"The Ride",audio:"the-ride.mp3",
  question:"Why is it important to fill up as many seats as possible?",
  options:["To help the ride slow down","To help the weight distribution","To help the people enjoy the ride","To help the ride go as fast as possible"],
  answer:1},
 {title:"Award",audio:"award.mp3",
  question:"Why is The Simpsons getting this award?",
  options:["It is funny and witty.","It has catchy one-liners.","It is said to predict the future.","It has references to pop culture."],
  answer:2},
 {title:"The Algorithm",audio:"the-algorithm.mp3",
  question:"Why might the app show you more videos that make you angry?",
  options:["Because angry videos get more likes.","Because your friends have shared them.","Because you did not scroll past them.","Because the app thinks you enjoy them."],
  answer:2}
];
const $=id=>document.getElementById(id),app=$("app"),au=$("au");
const PLAY='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 1l15 9-15 9z" fill="currentColor"/></svg>',PAUSE='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 1h5v18H3zM12 1h5v18h-5z" fill="currentColor"/></svg>';
const fmt=s=>isFinite(s)?Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"):"0:00";
let i=0,score=0,tries=0,pick=null,done=false;
const steps=()=>{$("steps").innerHTML=TASKS.map((_,k)=>`<span class="${k<i||k===i&&done?"on":""}"></span>`).join("")};
function render(){
 const t=TASKS[i];tries=0;pick=null;done=false;
 app.innerHTML=`<section class="flate"><p class="dus">Task ${i+1} of ${TASKS.length}</p><h1>${t.title}</h1>
 <div class="spiller"><button type="button" class="pp" id="pp" aria-label="Play">${PLAY}</button><input type="range" id="bar" min="0" max="100" step="0.1" value="0" aria-label="Position in the recording"><span class="tid" id="tid"></span></div>
 <p class="dus">Listen as many times as you need.</p>
 <h2 class="q" id="q">${t.question}</h2>
 <div class="opts" role="radiogroup" aria-labelledby="q">${t.options.map((o,k)=>`<button type="button" class="opt" role="radio" aria-checked="false" data-o="${k}"><i>${"ABCD"[k]}</i><span>${o}</span></button>`).join("")}</div>
 <div class="bunn"><button type="button" class="go" id="check" disabled>Check answer</button><p class="fb" id="fb" aria-live="polite"></p></div></section>`;
 $("bar").oninput=e=>{if(au.duration)au.currentTime=e.target.value/100*au.duration};
 au.src=t.audio;steps();tid();scrollTo(0,0);
}
function tid(){if(!$("tid"))return;$("tid").textContent=fmt(au.currentTime)+" / "+fmt(au.duration);$("bar").value=au.currentTime/au.duration*100||0}
function spill(){const p=$("pp");if(p){p.innerHTML=au.paused?PLAY:PAUSE;p.setAttribute("aria-label",au.paused?"Play":"Pause")}}
for(const n of ["timeupdate","loadedmetadata","seeked"])au.addEventListener(n,tid);
for(const n of ["play","pause","ended","emptied"])au.addEventListener(n,spill);
au.addEventListener("error",()=>{if($("fb")){$("fb").className="fb w";$("fb").textContent="The recording did not load. Try to reload the page."}});
function check(){
 const t=TASKS[i],fb=$("fb"),btn=$("check"),el=app.querySelector(`[data-o="${pick}"]`);
 if(done){i++;i<TASKS.length?render():finish();return}
 tries++;
 if(pick===t.answer){
  if(tries===1)score++;done=true;el.classList.add("right");el.firstChild.textContent="✓";
  fb.className="fb r";fb.textContent=tries===1?"Correct!":"Correct. Well done for listening again.";
 }else{
  el.classList.add("wrong");el.firstChild.textContent="✗";fb.className="fb w";
  if(tries<2){el.disabled=true;el.setAttribute("aria-checked","false");pick=null;btn.disabled=true;fb.textContent="Not quite. Listen again and try once more.";return}
  done=true;const r=app.querySelector(`[data-o="${t.answer}"]`);r.classList.add("right");r.firstChild.textContent="✓";
  fb.textContent="The right answer is marked with ✓. Listen once more and hear why.";
 }
 app.querySelectorAll(".opt").forEach(b=>b.disabled=true);
 btn.textContent=i<TASKS.length-1?"Next task":"See your result";steps();
}
function finish(){
 au.pause();
 app.innerHTML=`<section class="flate slutt"><h1>Mission complete</h1><p class="dus">Right on the first try</p><p class="tall">${score} of ${TASKS.length}</p><button type="button" class="go" id="again">Start again</button></section>`;
}
app.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;
 if(b.id==="pp")au.paused?au.play().catch(()=>{}):au.pause();
 else if(b.dataset.o){pick=+b.dataset.o;app.querySelectorAll(".opt").forEach(x=>x.setAttribute("aria-checked",x===b));$("check").disabled=false}
 else if(b.id==="check")check();
 else if(b.id==="again"){i=0;score=0;render()}
});
render();
}
