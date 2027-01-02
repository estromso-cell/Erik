{
// The Wild Excuse: one place and one reason are drawn separately, so every reason must fit every place.
const PLACES=["at the zoo","on a ferry","at the airport","in a supermarket","at the dentist’s","in a lift","on the roof of the school","at the swimming pool","in a dark forest","at a petrol station","in a castle","at the hairdresser’s","on a farm","at a football stadium","in a museum","on top of a mountain","at a wedding","in the school kitchen","on a beach","at the cinema","in a library","at a bus stop","in a tunnel","at your neighbour’s house"];
const WHY=["A penguin stole your shoes.","You were in a film by mistake.","Everybody thought you were a famous singer.","You had to help a lost alien.","Your trousers fell into a hole.","A goat ate your homework.","You were glued to a chair.","You had to dance until the music stopped.","A robot would not let you leave.","You found a treasure map.","Your hair turned green.","You had to save a cat from a giant snake.","You fell asleep in a shopping trolley.","A magician made your bag disappear.","You had to hide from an angry goose.","You won a pie-eating contest.","Your clothes started to shrink.","The police thought you were a spy.","A monkey took your phone and called your mum.","You were locked in a toilet with a clown.","You had to fight a ghost with an umbrella.","A very old lady challenged you to a race.","You swallowed a whistle and could not speak.","It started raining spaghetti."];
const $=id=>document.getElementById(id),pick=a=>a[Math.floor(Math.random()*a.length)];
let open=false,x={p:[],r:[],q:0,seen:false};
const KEY="just-talk-excuse-v1",save=()=>{try{localStorage.setItem(KEY,JSON.stringify(x))}catch(e){}};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&Array.isArray(o.p)&&Array.isArray(o.r)&&PLACES[o.p.at(-1)]&&WHY[o.r.at(-1)])x={p:o.p,r:o.r,q:+o.q||0,seen:!!o.seen}}catch(e){}
// Every place and reason is used once before any of them comes back.
const unused=(all,used)=>{let a=all.map((_,i)=>i).filter(i=>!used.includes(i));if(!a.length){const l=used.at(-1);used.length=0;a=all.map((_,i)=>i).filter(i=>i!==l)}used.push(pick(a))};
function show(){
  const has=x.p.length>0;
  $("card").classList.toggle("back",!has);
  $("exc").hidden=!has;
  $("exc").innerHTML=!has?"":open?`<small>You were</small><p class="stortekst">${PLACES[x.p.at(-1)]}</p><small>What happened?</small><p class="stortekst">${WHY[x.r.at(-1)]}</p>`
    :x.seen?"<p class="stortekst">Sorry I’m late!</p><small>Ask me questions. Where was I? What happened?</small>"
    :"<p class="stortekst">Top secret!</p><small>Only you can look at this card.</small>";
  $("look").textContent=!has?"Draw an excuse":open?"Hide my card":"Show my card";
  $("fresh").disabled=!has;$("minus").disabled=!x.q;$("plus").disabled=!has;
  $("qn").textContent=x.q+(x.q===1?" question":" questions");
}
function fresh(){unused(PLACES,x.p);unused(WHY,x.r);x.q=0;x.seen=open=false;show();save();const k=$("card");k.classList.remove("land");void k.offsetWidth;k.classList.add("land")}
function look(){if(!x.p.length)return fresh();open=!open;if(open)x.seen=true;show();save()}
function count(d){x.q=Math.max(0,x.q+d);show();save()}
$("look").onclick=$("deck").onclick=look;$("fresh").onclick=fresh;$("plus").onclick=()=>count(1);$("minus").onclick=()=>count(-1);
$("rules").onclick=()=>$("how").showModal();$("help").onclick=()=>$("tips").showModal();
document.querySelectorAll("dialog .go").forEach(b=>b.onclick=()=>b.closest("dialog").close());
document.addEventListener("keydown",e=>{if(document.querySelector("dialog[open]")||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(e.key===" "&&!e.target.closest("button,a")){e.preventDefault();look()}});
show();
}
