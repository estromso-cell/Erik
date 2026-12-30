{
// WORD|four forbidden words (level "2 forbidden" shows the first two)|help words. A help word must never also be a forbidden word on the same card.
const SETS=[["Easy",`JUNK FOOD|pizza,hamburger,unhealthy,fast|chips,salty,tasty
BIRTHDAY|cake,presents,party,year|born,candles,older
STAR|yellow,night,sky,shine|space,far away,wish
MONTH|twelve,year,weeks,January|thirty days,calendar,July
BALL|round,football,throw,kick|game,bounce,tennis
GIRL|daughter,sister,boy,woman|she,young,female
BIKE|cycle,wheels,ride,helmet|two,pedals,road
BOY|brother,son,girl,man|he,young,male
SCHOOLBAG|book,school,back,carry|pencil case,heavy,shoulders
HORSE|ride,legs,animal,farm|run,big,stable
SPRING|snowdrops,season,summer,flowers|April,warmer,birds
MONKEY|animal,bananas,climb,tree|jungle,funny,long tail
CHICKEN|egg,eat,bird,farm|wings,feathers,nuggets
SNOW|white,cold,winter,ski|December,falls,soft
SOCK|foot,inside,shoe,wear|warm,pair,wool
FISH|sea,swim,water,eat|salmon,ocean,catch
TELEPHONE|call,cell phone,talk,ring|number,hello,pocket
TOAST|bread,butter,breakfast,hot|brown,slice,jam
SHOE|foot,walk,sock,wear|pair,run,buy
ICE CREAM|cold,summer,eat,sweet|chocolate,cone,frozen
UMBRELLA|rain,sun,wet,hold|open,dry,Bergen
SEASON|winter,summer,year,four|three months,autumn,weather
GUITAR|play,strings,music,instrument|rock band,wood,fingers
HAM|pig,Christmas,meat,sandwich|pink,slice,salty
BOOK|read,words,pages,story|author,library,chapter
CARROT|orange,rabbit,vegetable,eat|long,snowman,healthy
BROTHER|boy,family,sister,parents|same mum,older,he
NOSE|smell,face,breathe,blow|two holes,air,middle
CAP|head,clothes,hat,sun|baseball,wear,front
TONGUE|mouth,taste,lick,talk|pink,ice cream,long`],["Medium",`HEADPHONES|music,ears,listen,sound|wireless,loud,bus
PASSWORD|secret,log in,computer,letters|remember,type,numbers
SELFIE|photo,phone,camera,yourself|smile,arm,post
HOMEWORK|school,teacher,exercise,finish|maths,evening,boring
CHARGER|phone,battery,electricity,cable|plug,empty,wall
TEACHER|school,learn,classroom,job|adult,explain,lessons
PIZZA|Italy,cheese,round,eat|slice,tomato,oven
FOOTBALL|goal,team,kick,match|eleven,grass,Haaland
HAIRDRESSER|cut,scissors,short,job|salon,wash,style
DENTIST|teeth,doctor,mouth,pain|chair,brush,sugar
AIRPORT|plane,fly,travel,suitcase|passport,tickets,security
HOLIDAY|summer,travel,free,beach|relax,July,hotel
CINEMA|film,popcorn,watch,dark|big screen,seats,tickets
LIBRARY|books,quiet,borrow,read|shelves,building,card
HOSPITAL|sick,doctor,nurse,bed|operation,building,ambulance
TREASURE|pirate,gold,map,find|box,island,rich
GHOST|dead,scary,white,haunted|castle,walls,boo
VAMPIRE|blood,teeth,night,bite|Dracula,garlic,bat
ZOMBIE|dead,brain,walk,eat|slow,monster,grave
ROBOT|machine,metal,human,computer|battery,program,factory
ALIEN|space,green,planet,UFO|Mars,stranger,visit
PIRATE|ship,treasure,parrot,sea|hook,captain,eye patch
WEDDING|marry,bride,dress,ring|church,love,cake
FIREWORKS|New Year,sky,bang,colours|midnight,rockets,loud
TATTOO|skin,ink,needle,picture|arm,forever,hurts
SUNGLASSES|eyes,summer,dark,wear|cool,bright,face
FRIDGE|cold,food,kitchen,milk|door,fresh,electric
MIRROR|look,see,glass,bathroom|wall,yourself,selfie
PILLOW|sleep,bed,head,soft|feathers,neck,tired
BABYSITTER|children,evening,parents,look after|young,money,take care of`],["Tricky",`FRIENDSHIP|people,together,trust,like|best,years,help
SECRET|tell,nobody,know,hide|whisper,private,surprise
DREAM|sleep,night,wish,future|pillow,imagine,strange
LUCK|win,good,bad,chance|lottery,dice,four-leaf clover
JEALOUS|want,boyfriend,other,feeling|envy,love,angry
BORED|nothing,fun,do,tired|long lesson,yawn,interesting
EMBARRASSED|red,face,people,shy|mistake,fall,hide
PROUD|happy,good,parents,feeling|win,medal,yourself
HOMESICK|away,miss,family,sad|camp,far,cry
FREEDOM|choose,prison,want,rights|country,decide,birds
PEACE|war,fight,quiet,world|Nobel Prize,white bird,soldiers
CLIMATE CHANGE|weather,warm,pollution,Earth|ice,temperature,cars
FAKE NEWS|true,lie,internet,believe|story,wrong,share
INFLUENCER|followers,Instagram,famous,money|TikTok,adverts,videos
FAMOUS|known,actor,everybody,star|red carpet,singer,fans
PRANK|joke,funny,trick,friends|April,laugh,surprise
DEADLINE|late,time,finish,hand in|homework,Friday,last day
STRESS|busy,exam,tired,time|too much,worry,relax
APOLOGY|sorry,say,wrong,forgive|mistake,flowers,feel bad
PROMISE|keep,break,do,say|future,honest,friend
GOSSIP|talk,people,rumour,behind|secret,whisper,stories
EXPENSIVE|money,cheap,cost,buy|diamonds,price,rich
POCKET MONEY|parents,week,buy,get|children,coins,housework
PART-TIME JOB|work,money,after school,shop|weekend,teenager,earn
TRADITION|Christmas,old,every year,culture|17 May,family,grandparents
SUPERSTITION|black cat,thirteen,luck,believe|ladder,broken mirror,Friday
ACCENT|speak,language,country,sound|Scottish,voice,pronounce
SPOILER|film,end,tell,series|angry,secret,watch
PLOT TWIST|story,surprise,end,film|unexpected,suddenly,book
MEMORY|remember,past,forget,brain|childhood,photos,old`]].map(([n,t])=>[n,t.split("\n").map(l=>{const[w,f,h]=l.split("|");return{id:w,w,f:f.split(","),h:h.split(",")}})]);
const $=id=>document.getElementById(id),KEY="forbidden-words-v1",all=q=>[...document.querySelectorAll(q)];
let s={hist:[],at:-1,off:[],mine:"",lvl:2,sec:90,score:[0,0],team:0},clock=false,hidden=false,run=null,sum=null,tick=0,deck=new Map();

const own=()=>{const seen=new Set();return s.mine.split("\n").map(l=>{const i=l.indexOf(":"),w=(i<0?l:l.slice(0,i)).trim().toUpperCase().slice(0,40);
  const[f,h]=(i<0?"":l.slice(i+1)).split("+").concat("").map(p=>p.split(",").map(x=>x.trim().slice(0,30)).filter(Boolean).slice(0,4)),low=f.map(x=>x.toLowerCase());
  return{id:"*"+w,w,f,h:h.filter(x=>!low.includes(x.toLowerCase()))}}).filter(c=>c.w&&c.f.length&&!seen.has(c.id)&&seen.add(c.id))};
const build=()=>{deck=new Map([...SETS.flatMap(x=>x[1]),...own()].map(c=>[c.id,c]))};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
const active=()=>[...deck.keys()].filter(i=>!s.off.includes(i));
const left=()=>active().filter(i=>!s.hist.includes(i));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const mmss=n=>Math.floor(n/60)+":"+String(n%60).padStart(2,"0");
const land=()=>{const k=$("card");k.classList.remove("land");void k.offsetWidth;k.classList.add("land")};

function next(){
  if(!active().length)return null;
  let n=left();
  if(!n.length){const last=s.hist.at(-1);s.hist=[];n=left();if(n.length>1)n=n.filter(i=>i!==last)}
  const c=pick(n);s.hist.push(c);s.at=s.hist.length-1;return c;
}
const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="#1c1b1a" stroke-width="3.4"/><path d="M5.5 5.5l13 13" stroke="#1c1b1a" stroke-width="3.4"/></svg>';
function face(c){
  const help=!s.lvl;
  $("word").textContent=c.w;$("word").classList.toggle("long",c.w.length>11);
  $("say").textContent=help?c.h.length?"These words can help you:":"Explain the word.":"Don’t say:";
  $("no").classList.toggle("help",help);
  $("no").replaceChildren(...(help?c.h:c.f.slice(0,s.lvl)).map(t=>{const li=document.createElement("li");li.innerHTML=ICON;li.append(t);return li}));
}
const pts=r=>r.log.filter(x=>x.r==="got").length;
function show(){
  const c=run?deck.get(run.id):!clock&&!hidden&&deck.get(s.hist[s.at]),has=!!deck.get(s.hist[s.at]),n=left().length,none=!active().length;
  $("hello").hidden=!!c||!!sum;for(const i of["word","say","no"])$(i).hidden=!c;$("sum").hidden=!sum;
  if(c)face(c);
  $("rule").textContent=s.lvl?"Don’t say the yellow words.":"Use the blue words.";
  if(sum){const p=pts(sum);$("sum").querySelector("h2").textContent=`Time! Team ${sum.team+1} got ${p} ${p===1?"point":"points"}`;
    $("log").replaceChildren(...sum.log.map(x=>{const b=document.createElement("button");b.type="button";b.className=x.r;b.textContent=({got:"✓ ",skip:"– ",oops:"✕ "})[x.r]+x.w;
      b.setAttribute("aria-label",x.w+": "+({got:"got it",skip:"skipped",oops:"forbidden word"})[x.r]);
      b.onclick=()=>{const o=pts(sum);x.r=({got:"skip",skip:"oops",oops:"got"})[x.r];s.score[sum.team]+=pts(sum)-o;const k=sum.log.indexOf(x);show();save();$("log").children[k].focus()};return b}))}
  $("one").hidden=clock;$("ready").hidden=!clock||!!run;$("play").hidden=$("clockrow").hidden=!run;
  $("modes").hidden=$("choose").hidden=$("level").hidden=!!run;
  $("draw").textContent=!has?"Draw a card":n?"Next card":"Shuffle and start again";
  $("draw").disabled=$("go").disabled=none;
  $("prev").disabled=s.at<1;$("swap").disabled=!has||!n;$("hide").disabled=!has;$("hide").textContent=hidden&&has?"Show card":"Hide card";
  $("go").textContent=`Start team ${s.team+1}`;
  $("count").textContent=none?"No cards selected":n?n+(n===1?" card left":" cards left"):"That was the last card";
  $("count").hidden=clock;$("score").hidden=!clock;
  all("#score span").forEach((e,i)=>{e.lastElementChild.textContent=s.score[i];e.classList.toggle("now",i===s.team)});
  all("#level button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.l===s.lvl));
  all("#secs button").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.s===s.sec));
}
const say=()=>{const c=deck.get(run?run.id:s.hist[s.at]);$("live").textContent=c?c.w:""};
function draw(){if(next()===null)return;hidden=false;show();save();say();land()}
function swap(){const n=left();if(s.at<0||!n.length)return;const c=pick(n);s.hist.splice(s.at,1);s.hist.push(c);s.at=s.hist.length-1;hidden=false;show();save();say();land()}
function back(){if(s.at<1)return;s.at--;hidden=false;show();save();say()}
function hide(){if(s.at<0)return;hidden=!hidden;show()}

function go(){const id=next();if(id===null)return;sum=null;run={id,log:[],team:s.team,end:Date.now()+s.sec*1000};show();save();say();land();beat();tick=setInterval(beat,200);$("got").focus({preventScroll:true})}
function beat(){const r=Math.max(0,run.end-Date.now()),n=Math.ceil(r/1000);$("clock").textContent=mmss(n);$("bar").firstElementChild.style.transform=`scaleX(${r/s.sec/1000})`;if(!n)finish()}
function mark(r){if(!run)return;run.log.push({w:deck.get(run.id).w,r});run.id=next();show();save();say();land()}
function finish(){clearInterval(tick);run.log.push({w:deck.get(run.id).w,r:"skip"});sum=run;run=null;s.score[sum.team]+=pts(sum);s.team=1-sum.team;show();save();$("live").textContent=$("sum").querySelector("h2").textContent;$("sum").scrollTop=0}
function route(){if(run){clearInterval(tick);run=null}clock=location.hash==="#beat-the-clock";sum=null;hidden=false;
  all("#modes a").forEach(a=>(a.hash==="#beat-the-clock")===clock?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));show()}

function boxes(){
  const groups=[...SETS,["Mine",own()]].filter(g=>g[1].length);
  $("list").replaceChildren(...groups.flatMap(([n,cs])=>{
    const h=document.createElement("h3"),d=document.createElement("div"),l=document.createElement("label"),a=document.createElement("input");
    a.type="checkbox";l.append(a,`${n} (${cs.length} ${cs.length===1?"card":"cards"})`);h.append(l);d.className="rutenett";
    const sync=()=>{const k=cs.filter(c=>!s.off.includes(c.id)).length;a.checked=k===cs.length;a.indeterminate=k>0&&k<cs.length};
    const set=(ids,on)=>{s.off=s.off.filter(i=>!ids.includes(i));if(!on)s.off.push(...ids);sync();show();save()};
    const bs=cs.map(c=>{const l=document.createElement("label"),b=document.createElement("input");b.type="checkbox";b.checked=!s.off.includes(c.id);b.onchange=()=>set([c.id],b.checked);l.append(b,c.w);d.append(l);return b});
    a.onchange=()=>{bs.forEach(b=>b.checked=a.checked);set(cs.map(c=>c.id),a.checked)};sync();return[h,d]}));
  const k=own().length;$("minen").textContent=k?k+(k===1?" card":" cards")+" of your own. Saved in this browser.":"";
}
$("mine").oninput=()=>{s.mine=$("mine").value;build();s.hist=s.hist.filter(i=>deck.has(i));s.at=Math.min(s.at,s.hist.length-1);boxes();show();save()};
$("choose").onclick=()=>{$("mine").value=s.mine;boxes();$("dlg").showModal();$("dlg").scrollTop=0};
$("done").onclick=()=>$("dlg").close();
$("reset").onclick=()=>{s.hist=[];s.at=-1;show();save();$("dlg").close()};
$("draw").onclick=draw;$("swap").onclick=swap;$("prev").onclick=back;$("hide").onclick=hide;$("go").onclick=go;
for(const r of["got","skip","oops"])$(r).onclick=()=>mark(r);
$("newgame").onclick=()=>{if(run){clearInterval(tick);run=null}s.score=[0,0];s.team=0;sum=null;show();save()};
all("#level button").forEach(b=>b.onclick=()=>{s.lvl=+b.dataset.l;show();save()});
all("#secs button").forEach(b=>b.onclick=()=>{s.sec=+b.dataset.s;show();save()});
all(".tipsb").forEach(b=>b.onclick=()=>$("tips").showModal());$("ok").onclick=()=>$("tips").close();
addEventListener("hashchange",route);
addEventListener("keydown",e=>{
  if($("dlg").open||$("tips").open||e.repeat||e.ctrlKey||e.metaKey||e.altKey||clock)return;
  if(e.key==="ArrowRight"||e.key===" "&&!e.target.closest("button,a")){e.preventDefault();draw()}
  if(e.key==="ArrowLeft"){e.preventDefault();back()}
});
{let o;try{o=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(o&&typeof o==="object"){if(typeof o.mine==="string")s.mine=o.mine;build();
    const ids=a=>Array.isArray(a)?[...new Set(a)].filter(i=>deck.has(i)):[];
    s.hist=ids(o.hist);s.off=ids(o.off);s.at=Number.isInteger(o.at)?Math.min(Math.max(o.at,s.hist.length?0:-1),s.hist.length-1):s.hist.length-1;
    if([0,2,4].includes(o.lvl))s.lvl=o.lvl;if([60,90,120].includes(o.sec))s.sec=o.sec;
    if(Array.isArray(o.score)&&o.score.length===2&&o.score.every(Number.isInteger))s.score=o.score;s.team=o.team===1?1:0}
  else build();route()};
}
