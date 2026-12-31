{
// The Wild Excuse: one place and one reason are drawn separately, so every reason must fit every place.
const PLACES=["at the zoo","on a ferry","at the airport","in a supermarket","at the dentist’s","in a lift","on the roof of the school","at the swimming pool","in a dark forest","at a petrol station","in a castle","at the hairdresser’s","on a farm","at a football stadium","in a museum","on top of a mountain","at a wedding","in the school kitchen","on a beach","at the cinema","in a library","at a bus stop","in a tunnel","at your neighbour’s house"];
const WHY=["A penguin stole your shoes.","You were in a film by mistake.","Everybody thought you were a famous singer.","You had to help a lost alien.","Your trousers fell into a hole.","A goat ate your homework.","You were glued to a chair.","You had to dance until the music stopped.","A robot would not let you leave.","You found a treasure map.","Your hair turned green.","You had to save a cat from a giant snake.","You fell asleep in a shopping trolley.","A magician made your bag disappear.","You had to hide from an angry goose.","You won a pie-eating contest.","Your clothes started to shrink.","The police thought you were a spy.","A monkey took your phone and called your mum.","You were locked in a toilet with a clown.","You had to fight a ghost with an umbrella.","A very old lady challenged you to a race.","You swallowed a whistle and could not speak.","It started raining spaghetti."];
// Edit, add or remove cards here. New cards go at the end.
const CARDS=[
"Present yourself.","Your favourite song.","Your idol.","A childhood memory.","What makes you sad?","A place you would like to visit.","Something that really hurts.",
"A nice dream you had.","What makes a great weekend?","Present the person sitting next to you.","Tell us about your hobby.","What is great about summer?","What makes you angry?","Your best subject in school.",
"Music that you don’t like.","What you think about vegetables.","The best day of the week.","Your biggest fear.","What you think about sports.","A colour you would not wear.","What makes a good party?",
"Popcorn or crisps?","Milk or Coke?","What makes you cry?","What makes you happy?","What scares you?","A good book you’ve read.","What makes a good teacher?",
"Describe today’s weather.","What makes you laugh?","An animal you dislike.","Your favourite food.","What makes you nervous?","Describe a good friend.",
"A useful rule in school.","Make a wish.","What you think about snow.","An animal you like.","What you did last night.","What you will do tomorrow.",
"What you think about fruit.","A sport you like to watch.","Your favourite colour.","A nice place you have been to.","Your favourite music.",
// Story cards: every card that starts with "When" gets the "Just talk!" heading.
"When your family won a trip to Australia…","When you found 10,000 crowns…","When you ate cat food by mistake…","When you ate ants on a sandwich…",
"When you killed a dangerous spider with your toe!","When you got lost in the jungle…","When you forgot to pay in the food store…","When your sister cut your hair…",
"When you met Santa Claus for real!","When you dropped your cell phone in the toilet…","When you missed your mom’s birthday!","When your neighbour thought you were a burglar…",
"When you met an alien and he showed you his spaceship…","When you were extremely late for school…","When you had a dream about crocodiles…","When you found an angry cat, and realized it was a tiger…",
"When it started raining Coke…","When dad kicked a football through the window…","When you found rats in the kitchen…",
// New stories, added after the original 64 cards.
"When you woke up and could speak to animals…","When a seagull stole your lunch…","When you got stuck in a lift with a famous person…","When you fell asleep on the bus and woke up in another country…",
"When your teacher turned into a frog…","When you were invisible for one day…","When you accidentally became the head teacher…","When your homework really was eaten by a dog…",
"When you found a secret door at school…","When you sent a message to the wrong person…","When you won a competition you had never entered…","When you found a dinosaur egg in the garden…",
"When you got locked inside a shopping centre all night…","When your grandmother became a famous rapper…","When you woke up with blue hair…","When you scored the winning goal by mistake…",
"When a moose walked into the classroom…","When you found a message in a bottle…","When you swapped lives with your best friend…","When you burned the Christmas dinner…",
"When you travelled 100 years back in time…","When your phone started answering you back…","When the king came to your house for dinner…","When everything on your holiday went wrong…",
"When you got on the wrong plane…","When you opened a parcel that was not for you…"];
const FRESH=64;
const story=t=>t.startsWith("When ");
const put=t=>{$("text").textContent=t;$("card").classList.toggle("story",story(t))};
const $=id=>document.getElementById(id),KEY="just-talk-v1";
const ok=a=>Array.isArray(a)?[...new Set(a)].filter(i=>Number.isInteger(i)&&CARDS[i]):[];
let hist=[],at=-1,off=new Set(),busy=false,tick=0;
const load=s=>{if(!s)return;hist=ok(s.hist);off=new Set(ok(s.off));if(!(s.n>FRESH)&&CARDS.every((t,i)=>i>=FRESH||!story(t)||off.has(i)))CARDS.forEach((_,i)=>i>=FRESH&&off.add(i));at=Number.isInteger(s.at)?Math.min(Math.max(s.at,-1),hist.length-1):hist.length-1;if(hist.length&&at<0)at=0};
const state=()=>({hist,at,off:[...off],n:CARDS.length});
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(state()))}catch(e){}};
const left=()=>CARDS.map((_,i)=>i).filter(i=>!off.has(i)&&!hist.includes(i));
const pick=a=>a[Math.floor(Math.random()*a.length)];

let wild=false,open=false,x={p:[],r:[],q:0,seen:false};
const XKEY="just-talk-excuse-v1",xsave=()=>{try{localStorage.setItem(XKEY,JSON.stringify(x))}catch(e){}};
try{const o=JSON.parse(localStorage.getItem(XKEY));if(o&&Array.isArray(o.p)&&Array.isArray(o.r)&&o.p.length&&o.r.length&&PLACES[o.p.at(-1)]&&WHY[o.r.at(-1)])x={p:o.p,r:o.r,q:+o.q||0,seen:!!o.seen}}catch(e){}
const unused=(all,used)=>{let a=all.map((_,i)=>i).filter(i=>!used.includes(i));if(!a.length){const l=used.at(-1);used.length=0;a=all.map((_,i)=>i).filter(i=>i!==l)}used.push(pick(a))};
function fresh(){unused(PLACES,x.p);unused(WHY,x.r);x.q=0;x.seen=open=false;stop();show();xsave();land()}
function look(){if(!x.p.length)return fresh();open=!open;if(open)x.seen=true;show();xsave()}
function count(d){x.q=Math.max(0,x.q+d);show();xsave()}
const land=()=>{const k=$("card");k.classList.remove("land");void k.offsetWidth;k.classList.add("land")};
function showWild(){
  const has=x.p.length>0;
  $("card").classList.toggle("back",!has);$("card").classList.remove("story");
  $("exc").hidden=!has;
  $("exc").innerHTML=!has?"":open?`<small>You were</small><p>${PLACES[x.p.at(-1)]}</p><small>What happened?</small><p>${WHY[x.r.at(-1)]}</p>`
    :x.seen?"<p>Sorry I’m late!</p><small>Ask me questions. Where was I? What happened?</small>"
    :"<p>Top secret!</p><small>Only you can look at this card.</small>";
  $("look").textContent=!has?"Draw an excuse":open?"Hide my card":"Show my card";
  $("fresh").disabled=!has;$("minus").disabled=!x.q;$("plus").disabled=!has;
  $("qn").textContent=x.q+(x.q===1?" question":" questions");
}
function route(){
  if(busy)return setTimeout(route,100);
  wild=location.hash==="#wild-excuse";open=false;stop();
  document.querySelectorAll("#modes a").forEach(a=>(a.hash==="#wild-excuse")===wild?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  for(const i of["text","acts","count","choose"])$(i).hidden=wild;
  for(const i of["xacts","asked"])$(i).hidden=!wild;
  if(!wild)$("exc").hidden=true;
  $("live").textContent="";show();
}
function show(){
  if(wild)return showWild();
  const c=hist[at],n=left().length;
  $("card").classList.toggle("back",c===undefined);
  put(c===undefined?"":CARDS[c]);
  $("draw").textContent=!hist.length?"Draw a card":n?"Next card":"Shuffle and start again";
  $("draw").disabled=busy||off.size===CARDS.length;
  $("prev").disabled=busy||at<1;
  $("swap").disabled=busy||c===undefined||!n;
  $("count").textContent=off.size===CARDS.length?"No cards selected":n?n+(n===1?" card left":" cards left"):"That was the last card";
}
function spin(to){
  stop();
  const end=()=>{busy=false;show();save();$("live").textContent=CARDS[to];
    const k=$("card");k.classList.remove("land");void k.offsetWidth;k.classList.add("land")};
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return end();
  busy=true;show();
  const pool=CARDS.filter((_,i)=>!off.has(i));let k=0;
  const step=()=>{if(k++>8)return end();put(pick(pool));setTimeout(step,45+k*9)};
  step();
}
function draw(){
  if(busy||off.size===CARDS.length)return;
  let n=left();
  if(!n.length){const last=hist[hist.length-1];hist=[];n=left();if(n.length>1)n=n.filter(i=>i!==last)}
  const c=pick(n);hist.push(c);at=hist.length-1;spin(c);
}
function swap(){
  const n=left();if(busy||at<0||!n.length)return;
  const c=pick(n);hist.splice(at,1);hist.push(c);at=hist.length-1;spin(c);
}
function back(){if(busy||at<1)return;stop();at--;show();save();$("live").textContent=CARDS[hist[at]]}

const fill=document.querySelector("#bar i"),tb=[...document.querySelectorAll("#time button")];
function stop(){clearInterval(tick);tick=0;fill.style.transform="scaleX(0)";$("clock").textContent="";tb.forEach(b=>b.setAttribute("aria-pressed",false))}
tb.forEach(b=>b.onclick=()=>{
  const on=b.getAttribute("aria-pressed")==="true";stop();if(on)return;
  b.setAttribute("aria-pressed",true);
  const ms=b.dataset.s*1000,end=Date.now()+ms;
  const run=()=>{const r=Math.max(0,end-Date.now()),s=Math.ceil(r/1000);fill.style.transform=`scaleX(${r/ms})`;
    $("clock").textContent=s?Math.floor(s/60)+":"+String(s%60).padStart(2,"0"):"Time!";
    if(!s){clearInterval(tick);b.setAttribute("aria-pressed",false);$("live").textContent="Time!"}};
  tick=setInterval(run,200);run();
});

function list(){const g=f=>CARDS.map((t,i)=>f(t,i)?`<label><input type="checkbox" id="c${i}" ${off.has(i)?"":"checked"}><span>${t}</span></label>`:"").join("");
  $("list").innerHTML="<h3>Topics</h3>"+g(t=>!story(t))+"<h3>Stories</h3>"+g((t,i)=>story(t)&&i<FRESH)+"<h3>More stories</h3>"+g((t,i)=>i>=FRESH)}
const only=f=>{off=new Set(CARDS.map((_,i)=>i).filter(i=>f!==null&&story(CARDS[i])!==f));list();show();save()};
$("list").onchange=e=>{const i=+e.target.id.slice(1);e.target.checked?off.delete(i):off.add(i);show();save()};
$("choose").onclick=()=>{if(busy)return;list();$("dlg").showModal()};
$("done").onclick=()=>$("dlg").close();
$("all").onclick=()=>only(null);$("topics").onclick=()=>only(false);$("stories").onclick=()=>only(true);
$("reset").onclick=()=>{hist=[];at=-1;stop();show();save();$("dlg").close()};
$("draw").onclick=draw;$("deck").onclick=()=>wild?look():draw();$("swap").onclick=swap;$("prev").onclick=back;
document.addEventListener("keydown",e=>{
  if($("dlg").open||$("tips").open||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  if(wild){if(e.key===" "&&!e.target.closest("button,a")){e.preventDefault();look()}return}
  if(e.key==="ArrowRight"||e.key===" "&&!e.target.closest("button,a")){e.preventDefault();draw()}
  if(e.key==="ArrowLeft"){e.preventDefault();back()}
});
$("look").onclick=look;$("fresh").onclick=fresh;$("plus").onclick=()=>count(1);$("minus").onclick=()=>count(-1);
$("help").onclick=()=>$("tips").showModal();$("ok").onclick=()=>$("tips").close();
addEventListener("hashchange",route);
try{load(JSON.parse(localStorage.getItem(KEY)))}catch(e){}
route();
}
