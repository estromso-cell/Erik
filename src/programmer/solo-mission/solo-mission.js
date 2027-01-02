{
// Nivåene: oppdragene, omtrent tid i minutter, hvor mye eleven minst skriver, og hva det står på skrivefeltet
const LEVELS=[
{min:20,words:3,key:"solo1:",write:["three sentences","tre setninger"],M:[
{t:"The new student",n:"Presentere deg selv",e:"👋",
 listen:[
  ["Hi! My name is Lina. I am from Poland.","Where is Lina from?",[["🇵🇱","Poland"],["🇳🇴","Norway"],["🇺🇸","the USA"]]],
  ["I am fifteen years old.","How old is Lina?",[["1️⃣5️⃣","15"],["5️⃣","5"],["5️⃣0️⃣","50"]]],
  ["I have a dog and a cat.","What pets does she have?",[["🐶🐱","a dog and a cat"],["🐟","a fish"],["🐴","a horse"]]],
  ["I love football, but I hate maths.","What does she love?",[["⚽","football"],["➗","maths"],["🎵","music"]]]],
 build:["My name is Alex.","I am from Norway.","I like playing games."],
 speak:["Introduce yourself. Say three sentences.",["My name is …","I am … years old.","I like …"]]},
{t:"At the café",n:"Bestille mat",e:"🍕",
 listen:[
  ["Can I have a pizza, please?","What does he want to eat?",[["🍕","pizza"],["🍔","a burger"],["🥗","a salad"]]],
  ["And a glass of water, please.","What does he want to drink?",[["💧","water"],["🥤","cola"],["☕","coffee"]]],
  ["That is eighty kroner, please.","How much is it?",[["💰","80 kroner"],["🪙","18 kroner"],["💵","800 kroner"]]],
  ["Do you want to eat here or take away?","What does the waiter ask?",[["🪑","Eat here or take away?"],["🕐","What time is it?"],["💳","Card or cash?"]]]],
 build:["Can I have a burger, please?","I would like a cola.","How much is it?"],
 speak:["Order food and a drink at a café.",["Can I have …, please?","I would like …","How much is it?"]]},
{t:"Gaming",n:"Fortelle om spill",e:"🎮",
 listen:[
  ["I play games every day after school.","When does he play?",[["🏫","after school"],["🌅","before school"],["🌙","at night"]]],
  ["My favourite game is a football game.","What is his favourite game?",[["⚽","a football game"],["🏎️","a racing game"],["🧱","a building game"]]],
  ["I play with my friends online.","Who does he play with?",[["👥","his friends"],["👨‍👩‍👧","his family"],["🙋","nobody"]]],
  ["It is fun, but sometimes I get angry.","How does he feel sometimes?",[["😠","angry"],["😴","tired"],["😢","sad"]]]],
 build:["I play on my phone.","I play games after school.","I play with my friends."],
 speak:["Tell about a game you like. It can also be a show or a sport.",["My favourite game is …","I play it …","I like it because …"]]},
{t:"Lost in the city",n:"Veibeskrivelse",e:"🗺️",
 listen:[
  ["Excuse me, where is the bus station?","Where does she want to go?",[["🚌","the bus station"],["🏥","the hospital"],["🏪","the shop"]]],
  ["Go straight on.","Which way?",[["⬆️","straight on"],["⬅️","left"],["➡️","right"]]],
  ["Then turn left at the church.","Where does she turn left?",[["⛪","at the church"],["🏫","at the school"],["🌳","at the park"]]],
  ["The bus station is next to the park.","Where is the bus station?",[["🌳","next to the park"],["🏪","behind the shop"],["🌉","under the bridge"]]]],
 build:["Where is the train station?","Turn right at the shop.","It is near the school."],
 speak:["Explain the way from your classroom to another place at school.",["Go …","Turn left / right at …","It is next to …"]]},
{t:"My weekend",n:"Fortelle om helgen",e:"📅",
 listen:[
  ["On Saturday I went to the cinema.","Where did he go on Saturday?",[["🎬","the cinema"],["🏊","the swimming pool"],["🛒","the shop"]]],
  ["I watched a scary film.","What kind of film?",[["😱","a scary film"],["😂","a funny film"],["🚀","a space film"]]],
  ["On Sunday I stayed at home.","What did he do on Sunday?",[["🏠","stayed at home"],["⚽","played football"],["🚗","visited family"]]],
  ["I was very tired on Monday.","How was he on Monday?",[["😴","tired"],["😀","happy"],["🤒","ill"]]]],
 build:["Last weekend I played football.","I went to my friend's house.","It was a good day."],
 speak:["Tell about your last weekend.",["On Saturday I …","On Sunday I …","It was …"]]},
{t:"My future job",n:"Jobb og framtid",e:"🔧",
 listen:[
  ["I want to be a mechanic.","What job does he want?",[["🔧","mechanic"],["🩺","doctor"],["🍳","chef"]]],
  ["I like working with my hands.","What does he like?",[["✋","working with his hands"],["💻","working with computers"],["🗣️","talking to people"]]],
  ["I don't want to sit in an office.","What does he NOT want?",[["🏢","to sit in an office"],["🚗","to drive a car"],["🌳","to work outside"]]],
  ["I need to go to school for three more years.","How many more years at school?",[["3️⃣","three"],["2️⃣","two"],["5️⃣","five"]]]],
 build:["I want to be a chef.","I like working with people.","I want to earn money."],
 speak:["Tell about a job you want, or a job you don't want.",["I want to be …","I like …","I don't want to …"]]}]},
{min:25,words:20,key:"solo2:",write:["4–5 sentences","4–5 setninger"],M:[
{t:"The new student",n:"Presentere deg selv",e:"👋",
 listen:[
  ["Hi, I'm Jonas. I moved to Bergen from Oslo last summer, because my mum got a new job here.","Why did Jonas move to Bergen?",[["💼","His mum got a new job."],["👨","His dad got a new job."],["👵","He wanted to live near his grandparents."]]],
  ["At first I didn't know anyone, but after a few weeks I joined the football team.","How did he make friends?",[["⚽","He joined a football team."],["🏫","He met people in his class."],["🤾","He started playing handball."]]],
  ["I'm good at maths, but English is harder for me, especially writing.","What is difficult for Jonas?",[["✍️","writing in English"],["➗","maths"],["🗣️","speaking English"]]],
  ["In my free time I usually play the guitar or go for a run.","Which free-time activity does he NOT mention?",[["🎮","playing games"],["🎸","playing the guitar"],["🏃","running"]]]],
 build:["I moved here because my dad got a new job.","At first it was hard, but now I like it.","In my free time I usually play football."],
 speak:["Introduce yourself to a new class. Give reasons for what you say.",["My name is … and I live in …","I am good at … because …","In my free time I usually …","One thing you don't know about me is …"]]},
{t:"At the café",n:"Bestille mat",e:"🍕",
 listen:[
  ["Hi, could I get a chicken burger without onions, please? I'm allergic to them.","What does the customer NOT want?",[["🧅","onions"],["🧀","cheese"],["🍅","tomatoes"]]],
  ["I'm sorry, we've run out of chicken. Would you like a veggie burger instead?","What is the problem?",[["🐔","There is no more chicken."],["🥬","There are no more veggie burgers."],["🍳","The kitchen is closed."]]],
  ["Sure, that's fine. And could I have the bill when you have a moment?","What does the customer ask for at the end?",[["🧾","the bill"],["💧","a glass of water"],["📋","the menu"]]],
  ["That'll be one hundred and fifty kroner. Do you want to pay by card or cash?","How much does it cost?",[["💰","150 kroner"],["🪙","115 kroner"],["💵","50 kroner"]]]],
 build:["Could I have a pizza without cheese, please?","I'm sorry, but we don't have any more chicken.","Can I pay by card, please?"],
 speak:["You are at a café. Order food, ask a question about the menu, and pay.",["Could I have …, please?","Does it come with …?","Is it possible to get it without …?","Can I pay by …?"]]},
{t:"Gaming",n:"Fortelle om spill",e:"🎮",
 listen:[
  ["I've been playing this game for two years, and I still haven't finished it.","How long has she played the game?",[["📅","two years"],["🗓️","two weeks"],["⏱️","two months"]]],
  ["The best thing about it is that you can build your own world with friends.","What does she like best?",[["🧱","building a world with friends"],["🙋","building a world alone"],["🏆","winning against friends"]]],
  ["My parents think I play too much, so I'm only allowed to play at the weekend.","When can she play?",[["📆","only at the weekend"],["🌙","every evening"],["🏫","after school every day"]]],
  ["I don't really agree with them, but I understand why they worry.","How does she feel about her parents' rule?",[["🤔","She disagrees, but she understands."],["👍","She agrees with them."],["❓","She doesn't understand why they worry."]]]],
 build:["I have been playing this game for two years.","The best thing is that you can play with friends.","My parents think I play too much."],
 speak:["Review a game, show or app you use. What is good and what is bad about it?",["I have been playing / using … for …","The best thing about it is that …","One problem is that …","I would recommend it to … because …"]]},
{t:"Lost in the city",n:"Veibeskrivelse",e:"🗺️",
 listen:[
  ["Excuse me, is there a pharmacy near here? I need to buy something for a headache.","What is she looking for?",[["💊","a pharmacy"],["🏥","a doctor"],["🏪","a supermarket"]]],
  ["Yes, walk down this street until you get to the traffic lights, then turn right.","What should she do at the traffic lights?",[["➡️","turn right"],["⬅️","turn left"],["⬆️","go straight on"]]],
  ["It's opposite the big supermarket, so you can't miss it.","Where is the pharmacy?",[["↔️","opposite the supermarket"],["🛒","next to the supermarket"],["⬇️","behind the supermarket"]]],
  ["It takes about five minutes on foot, but it closes at six.","What is important to remember?",[["🕕","It closes at six."],["🕔","It opens at six."],["🚶","It takes six minutes to walk there."]]]],
 build:["Walk down this street until you get to the lights.","The shop is opposite the bus station.","It takes about ten minutes on foot."],
 speak:["A tourist asks you the way from your school to the city centre, or to another place you know. Explain the route and how long it takes.",["First you go …","When you get to …, turn …","It is next to / opposite …","It takes about … minutes by …"]]},
{t:"My weekend",n:"Fortelle om helgen",e:"📅",
 listen:[
  ["Last Saturday I was supposed to go to a concert, but it was cancelled because of the storm.","Why didn't he go to the concert?",[["🌪️","It was cancelled because of a storm."],["👥","His friends could not come."],["🎟️","The tickets were sold out."]]],
  ["Instead, my friends came over and we watched films until two in the morning.","What did he do instead?",[["🎬","watched films with friends"],["🎮","played games with friends"],["🎉","went to a party with friends"]]],
  ["On Sunday I was so tired that I didn't get up until lunchtime.","When did he get up on Sunday?",[["🍽️","at lunchtime"],["🕑","at two in the afternoon"],["🕙","at ten in the morning"]]],
  ["It wasn't the weekend I had planned, but it was actually really fun.","What did he think of the weekend?",[["👍","It was fun, even if it was not the plan."],["😐","It was boring, but relaxing."],["✅","It was exactly what he had planned."]]]],
 build:["Last weekend I was supposed to visit my cousin.","Instead, we stayed at home and watched a film.","It was not what I had planned, but it was fun."],
 speak:["Tell about a weekend or a holiday that did not go as planned. What happened, and how did it end?",["Last … I was going to …","But then …","Instead, we …","In the end it was … because …"]]},
{t:"My future job",n:"Jobb og framtid",e:"🔧",
 listen:[
  ["When I finish school, I'd like to become an electrician, because there are lots of jobs.","Why does she want to be an electrician?",[["💼","There are lots of jobs."],["💰","It pays well."],["👨‍🔧","Her dad is an electrician."]]],
  ["I did a week of work experience last year, and I really enjoyed it.","What did she do last year?",[["🧰","a week of work experience"],["📆","a month of work experience"],["📚","a week at a summer school"]]],
  ["The hardest part was getting up at six every morning.","What was hard?",[["⏰","getting up early"],["🕰️","working long days"],["🥶","working outside in the cold"]]],
  ["If I don't get an apprenticeship, I might study to become an engineer instead.","What is her plan B?",[["🎓","study to become an engineer"],["🔁","try again next year"],["🏪","work in a shop"]]]],
 build:["When I finish school, I would like to become a nurse.","I want this job because I like helping people.","If I don't get the job, I might study instead."],
 speak:["Tell about a job you would like to have in the future. Why, and what do you need to do to get there?",["When I finish school, I would like to …","I think I would be good at it because …","To get this job, I need to …","If that doesn't work, I might …"]]},
{t:"Screen time",n:"Skjermtid",e:"📱",
 listen:[
  ["I used to spend five hours a day on my phone, but now I try to keep it under three.","How much time does she try to spend on her phone now?",[["⬇️","less than three hours"],["5️⃣","about five hours"],["⬆️","more than three hours"]]],
  ["I deleted one video app last month, but I kept the chat app, because that's how I talk to my friends.","Why did she keep the chat app?",[["💬","to talk to her friends"],["🎬","to watch videos"],["📸","to post photos"]]],
  ["The hardest time is in the evening, when I'm tired and just want to scroll.","When is it hardest for her?",[["🌙","in the evening"],["🌅","in the morning"],["🏫","during the school day"]]],
  ["My dad says I should put my phone in the kitchen at night, and to be honest, it has helped me sleep better.","What happened when she left her phone in the kitchen?",[["😴","She slept better."],["😠","She argued with her dad."],["⏰","She woke up too late."]]]],
 build:["I spend too much time on my phone.","Now I leave my phone in the kitchen at night.","It has helped me sleep better."],
 speak:["How much time do you spend on your phone? Is it too much? Give reasons.",["I spend about … hours a day on …","I mostly use it to …","I think it is too much / OK because …","One thing I could change is …"]]},
{t:"Feeling ill",n:"Melde fravær",e:"🤒",
 listen:[
  ["Hi, it's Sara. I'm calling to say I can't come to school today, because I've had a fever since last night.","Why can't Sara come to school?",[["🌡️","She has a fever."],["🦷","She has a toothache."],["🚌","She missed the bus."]]],
  ["I had a headache yesterday too, but the fever is the worst part.","What is the worst part, according to Sara?",[["🔥","the fever"],["🤕","the headache"],["😴","being tired"]]],
  ["My mum is taking me to the doctor at eleven o'clock.","When is Sara going to the doctor?",[["🕚","at eleven"],["🕖","at seven"],["🕐","at one"]]],
  ["Could you tell my teacher that I'll send the homework on Friday instead of Wednesday?","When will she send the homework?",[["📅","on Friday"],["🗓️","on Wednesday"],["➡️","tomorrow"]]]],
 build:["I can't come to school today because I am ill.","I have had a headache since yesterday.","Could you tell my teacher, please?"],
 speak:["Call the school and say that you are ill. Explain what is wrong and when you think you will be back.",["Hi, this is …","I can't come to school today because …","I have had … since …","I think I will be back on …"]]},
{t:"Back to the shop",n:"Bytte en vare",e:"🛍️",
 listen:[
  ["Hi, I bought this hoodie here on Saturday, but it's too small.","What is the problem with the hoodie?",[["📏","It is too small."],["🎨","It is the wrong colour."],["🕳️","It has a hole."]]],
  ["I'd like to change it for a large. I don't need my money back.","What does the customer want?",[["🔁","a bigger size"],["💵","his money back"],["👕","a different hoodie"]]],
  ["Do you have the receipt? Without it, I can only give you a gift card.","What happens if he has no receipt?",[["🎁","He can only get a gift card."],["🚫","He cannot get anything."],["💵","He still gets his money back."]]],
  ["We don't have large in black, only in grey. Is that OK?","Which colour can he get in large?",[["🩶","grey"],["⬛","black"],["🟦","blue"]]]],
 build:["I bought this hoodie on Saturday.","It is too small for me.","Can I change it for a bigger size?"],
 speak:["You bought something that doesn't work or doesn't fit. Explain the problem in the shop and say what you want.",["I bought this … on …","The problem is that …","I would like to …","Do you have it in …?"]]},
{t:"Music",n:"Musikk",e:"🎵",
 listen:[
  ["I've listened to a lot of rap, but right now my favourite thing is old rock music from the seventies.","What music does he like best right now?",[["🎸","old rock music"],["🎤","rap"],["🎹","new pop music"]]],
  ["My uncle gave me his old record player, and that's how I discovered it.","How did he discover this music?",[["📀","through his uncle's record player"],["📱","through a streaming app"],["👨","his uncle took him to a concert"]]],
  ["Last summer I went to my first concert. It was loud and crowded, but amazing.","What does he NOT say about the concert?",[["💸","It was expensive."],["🔊","It was loud."],["👥","It was crowded."]]],
  ["Next year I want to learn the guitar, so I can play the songs myself.","Why does he want to learn the guitar?",[["🎸","to play the songs himself"],["🥁","to start a band"],["🏆","to win a competition"]]]],
 build:["My favourite kind of music is rock.","I listen to music when I walk to school.","Last summer I went to my first concert."],
 speak:["Tell about music you like. When do you listen to it, and why do you like it?",["My favourite kind of music is …","I usually listen to music when …","I like it because …","A song I really like is … because …"]]},
{t:"At the airport",n:"På flyplassen",e:"✈️",
 listen:[
  ["Good morning. Can I see your passport and your boarding pass, please?","What does the person ask to see?",[["🛂","passport and boarding pass"],["🧳","passport and suitcase"],["💳","bank card and boarding pass"]]],
  ["Your flight to London is delayed by forty minutes because of the fog.","Why is the flight delayed?",[["🌫️","because of fog"],["❄️","because of snow"],["🔧","because of a problem with the plane"]]],
  ["Boarding will start at gate twelve, not gate twenty as it says on your ticket.","Which gate must she go to?",[["🚪","gate 12"],["🎫","gate 20"],["2️⃣","gate 2"]]],
  ["Your bag is two kilos too heavy, so you'll have to take something out or pay extra.","What are her two choices?",[["⚖️","take something out or pay extra"],["🧳","buy a new bag or pay extra"],["🎒","take something out or carry the bag"]]]],
 build:["Can I see your passport, please?","The flight is delayed because of the weather.","Excuse me, where is gate twelve?"],
 speak:["Tell about a trip you have taken, or a trip you would like to take. How did you travel, and what happened?",["Last … I went to …","We travelled by …","The best / worst part was …","Next time I would like to …"]]},
{t:"A problem with a friend",n:"Gi råd",e:"🤝",
 listen:[
  ["My best friend has started spending all her time with a new group, and I feel left out.","How does the speaker feel?",[["😔","left out"],["😠","angry at the new group"],["😀","happy for her friend"]]],
  ["We used to walk home together every day, but now she always has other plans.","What did they use to do every day?",[["🚶","walk home together"],["🎮","play games online"],["🍕","eat lunch together"]]],
  ["I don't want to start a fight, so I haven't said anything yet.","Why hasn't she said anything?",[["🕊️","She doesn't want a fight."],["🙈","She is too shy."],["🤷","She doesn't care."]]],
  ["My brother thinks I should just tell her how I feel, and maybe he's right.","What is her brother's advice?",[["🗣️","tell her friend how she feels"],["👋","find new friends"],["⏳","wait and see what happens"]]]],
 build:["I feel left out when you have other plans.","We used to walk home together every day.","Maybe you should tell her how you feel."],
 speak:["A friend has a problem: their best friend doesn't have time for them anymore. Give your friend some advice.",["I think you should …","Maybe you could …","If I were you, I would …","Don't … because …"]]}]}];
let level=0;try{level=localStorage.getItem("solo-level")==="1"?1:0}catch(e){}
let L=LEVELS[level],M=L.M;
const STEPS=[["Listen","Lytt"],["Build","Bygg"],["Speak","Snakk"],["Done","Ferdig"]];
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const store={get(k,d){try{const v=localStorage.getItem(L.key+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(L.key+k,JSON.stringify(v))}catch(e){}}};
let log=store.get("log",[]);
const app=document.getElementById("app");
let lastKey="";const enter=k=>{if(k!==lastKey){const c=app.querySelector(".card");if(c)c.classList.add("enter");lastKey=k}};
let R=null,recorder=null,chunks=[],recURL=null,recSecs=0,recTimer=null,noMic=false;

let voices=[];const lv=()=>{try{voices=speechSynthesis.getVoices()}catch(e){}};try{lv();speechSynthesis.onvoiceschanged=lv}catch(e){}
function say(t){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/…/g,"..."));u.lang="en-GB";const v=voices.find(v=>/^en-GB/i.test(v.lang))||voices.find(v=>/^en/i.test(v.lang));if(v)u.voice=v;u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
const sayBtn=t=>`<button class="say" data-say="${esc(t)}" aria-label="Listen">${SPK}</button>`;
const shuffle=a=>{const b=a.slice();for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};

function nextIndex(){const h=location.hash.match(/^#m(\d+)$/);if(h&&M[h[1]-1])return h[1]-1;const n=M.findIndex(m=>!log.some(e=>e.m===m.t));return n<0?log.length%M.length:n}
function steps(on){document.getElementById("steps").innerHTML=on<0?"":STEPS.map((s,i)=>`<span class="${i===on?"on":i<on?"done":""}">${s[0]}</span>`).join("")}

// Ikonene for de fire stegene (fra ikon.njk), og hvordan Professor Storm står til hvert oppdrag
const IKON=["<path d=\"M16 62V50a34 34 0 0 1 68 0v12\"/><rect class=\"f\" x=\"12\" y=\"54\" width=\"18\" height=\"30\" rx=\"8\"/><rect class=\"f\" x=\"70\" y=\"54\" width=\"18\" height=\"30\" rx=\"8\"/><rect x=\"12\" y=\"54\" width=\"18\" height=\"30\" rx=\"8\"/><rect x=\"70\" y=\"54\" width=\"18\" height=\"30\" rx=\"8\"/>","<path class=\"f\" d=\"M14 40h72v44H14z\"/><path d=\"M14 40h72v44H14zM14 62h72M50 40v22M32 62v22M68 62v22M26 40V20h22v20\"/>","<path class=\"f\" d=\"M50 10a15 15 0 0 1 15 15v22a15 15 0 0 1-30 0V25a15 15 0 0 1 15-15z\"/><path d=\"M50 10a15 15 0 0 1 15 15v22a15 15 0 0 1-30 0V25a15 15 0 0 1 15-15zM22 46a28 28 0 0 0 56 0M50 74v16M34 90h32\"/>","<path class=\"f\" d=\"M28 16h52L68 36l12 20H28z\"/><path d=\"M28 88V16h52L68 36l12 20H28M16 88h24\"/>"];
const FIGUR={"The new student":"01","At the café":"12","Gaming":"36","Lost in the city":"09","My weekend":"08","My future job":"28","Screen time":"18","Feeling ill":"24","Back to the shop":"11","Music":"04","At the airport":"10","A problem with a friend":"32"};
function home(){
 steps(-1);const i=nextIndex(),m=M[i];
 app.innerHTML=`<div class="flate card"><p class="count">Today's mission · Dagens oppdrag</p><img class="storm-figur" src="../../bilder/storm/${FIGUR[m.t]||"01"}.webp" alt="" width="324" height="424"><h1>${esc(m.t)}</h1><p class="no">${esc(m.n)} · about ${L.min} minutes · ca. ${L.min} minutter</p>
 <ul class="plan">${STEPS.map((s,k)=>`<li><b aria-hidden="true"><svg class="ikon" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">${IKON[k]}</svg></b><span><strong>${s[0]}</strong> · ${s[1]}</span></li>`).join("")}</ul>
 <button class="go" id="start">Start</button>
 <p class="no oppdrag-t">All missions · Alle oppdragene</p>
 <div class="oppdrag">${M.map((x,k)=>{const d=log.some(e=>e.m===x.t);return `<a href="#m${k+1}"${k===i?' aria-current="true"':""} title="${esc(x.t)}" aria-label="${k+1}. ${esc(x.t)}${d?", completed":""}">${d?"✓":k+1}</a>`}).join("")}</div></div>`;
 enter("home"+log.length);
}
function start(){const i=nextIndex();R={i,m:M[i],step:0,li:0,ls:0,lt:0,bi:0,bs:0,bt:0,t0:Date.now(),text:"",opts:null,line:[],pool:null,solved:false};recURL=null;listen()}

function listen(){
 steps(0);const it=R.m.listen[R.li];if(!R.opts)R.opts=shuffle(it[2].map((o,k)=>({e:o[0],l:o[1],ok:k===0,st:""})));
 app.innerHTML=`<div class="flate card"><p class="count">Listen ${R.li+1} / ${R.m.listen.length}</p>
 <button class="play" data-say="${esc(it[0])}">${SPK} Play · Spill av</button>
 <p class="q">${esc(it[1])} ${sayBtn(it[1])}</p>
 <div class="opts">${R.opts.map((o,k)=>`<button class="opt ${o.st}" data-o="${k}" ${R.solved||o.st?"disabled":""}><b aria-hidden="true">${o.e}</b>${esc(o.l)}</button>`).join("")}</div>
 <div class="fb ${R.solved?"r":R.lt?"w":""}">${R.solved?"✓ Correct! · Riktig!":R.lt?"Try again. Press Play to listen once more.":""}</div>
 ${R.solved?`<button class="go" id="next">Next · Neste</button>`:""}</div>`;
 enter("l"+R.li);
 if(!R.solved&&!R.lt)setTimeout(()=>say(it[0]),300);
}
function pickOpt(k){const o=R.opts[k];if(o.ok){o.st="right";R.solved=true;if(R.lt===0)R.ls++}else{o.st="wrong";R.lt++}listen();if(R.solved)say(R.m.listen[R.li][0])}

function build(){
 steps(1);const s=R.m.build[R.bi],words=s.split(" ");
 if(!R.pool){let p;do{p=shuffle(words.map((w,k)=>({w,k})))}while(p.map(x=>x.w).join(" ")===s&&words.length>2);R.pool=p;R.line=[]}
 const full=R.pool.length===0,show=R.bt>=2&&!R.solved;
 app.innerHTML=`<div class="flate card"><p class="count">Build ${R.bi+1} / ${R.m.build.length}</p>
 <button class="play" data-say="${esc(s)}">${SPK} Listen to the sentence · Hør setningen</button>
 <p class="no" style="margin-top:12px">Tap the words in the right order. · Trykk på ordene i riktig rekkefølge.</p>
 <div class="legg ${R.solved?"ok":""}" aria-label="Your sentence">${R.line.map((t,k)=>`<button class="tile" data-back="${k}" ${R.solved?"disabled":""}>${esc(t.w)}</button>`).join("")}</div>
 <div class="ordbank">${R.pool.map((t,k)=>`<button class="tile" data-tile="${k}">${esc(t.w)}</button>`).join("")}</div>
 <div class="fb ${R.solved?"r":R.bt?"w":""}">${R.solved?"✓ Correct! · Riktig!":show?"The right sentence is: "+esc(s):R.bt?"Not quite. Listen again and move the words.":""}</div>
 ${R.solved||show?`<button class="go" id="nextb">Next · Neste</button>`:`<button class="go" id="check" ${full?"":"disabled"}>Check · Sjekk</button>`}</div>`;
 enter("b"+R.bi);
}
function checkBuild(){const s=R.m.build[R.bi];if(R.line.map(t=>t.w).join(" ")===s){R.solved=true;if(R.bt===0)R.bs++;say(s)}else R.bt++;build()}

function speakView(){
 steps(2);const sp=R.m.speak,canRec=!noMic&&window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia;
 const live=recorder&&recorder.state==="recording";
 app.innerHTML=`<div class="flate card"><p class="count">Speak</p><h2>${esc(sp[0])} ${sayBtn(sp[0])}</h2>
 <ul class="starters">${sp[1].map(s=>`<li><span>${esc(s)}</span>${sayBtn(s)}</li>`).join("")}</ul>
 ${canRec?`<p class="lab">Record yourself · Ta opp deg selv</p><div class="rec"><button class="recbtn ${live?"live":""}" id="rec">${live?"■ Stop · Stopp ("+recSecs+" s)":recURL?"● Record again · Ta opp på nytt":"● Record · Ta opp"}</button></div>${recURL&&!live?`<audio controls src="${recURL}"></audio>`:""}
 <p class="lab">Or write ${L.write[0]} · Eller skriv ${L.write[1]}</p>`:`<p class="lab">Write ${L.write[0]} · Skriv ${L.write[1]}</p>`}
 <textarea id="txt" aria-label="Your sentences">${esc(R.text)}</textarea>
 <button class="go" id="finish">Finish · Ferdig</button></div>`;
 enter("s");
 const ta=document.getElementById("txt");ta.addEventListener("input",()=>{R.text=ta.value;document.getElementById("finish").textContent="Finish · Ferdig"});
}
async function toggleRec(){
 if(recorder&&recorder.state==="recording"){recorder.stop();return}
 try{const stream=await navigator.mediaDevices.getUserMedia({audio:true});chunks=[];recorder=new MediaRecorder(stream);
  recorder.ondataavailable=e=>chunks.push(e.data);
  recorder.onstop=()=>{clearInterval(recTimer);stream.getTracks().forEach(t=>t.stop());recURL=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType||"audio/webm"}));speakView()};
  recorder.start();recSecs=0;recTimer=setInterval(()=>{recSecs++;const b=document.getElementById("rec");if(b)b.textContent="■ Stop · Stopp ("+recSecs+" s)"},1000);speakView()}
 catch(e){noMic=true;speakView()}
}
function finish(){
 const words=R.text.trim().split(/\s+/).filter(Boolean).length;
 if(!recURL&&words<L.words){const b=document.getElementById("finish");b.textContent=words?"Write a bit more · Skriv litt mer":"Record or write first · Ta opp eller skriv først";return}
 const mins=Math.max(1,Math.round((Date.now()-R.t0)/60000)),d=new Date();
 R.entry={m:R.m.t,date:d.toLocaleDateString("nb-NO"),time:d.toLocaleTimeString("nb-NO",{hour:"2-digit",minute:"2-digit"}),mins,listen:R.ls+"/"+R.m.listen.length,build:R.bs+"/"+R.m.build.length,rec:!!recURL,text:R.text.trim()};
 log.push(R.entry);store.set("log",log);receipt();
}
function logText(e){return `Solo Mission, level ${level+1}\nMission: ${e.m}\nDate: ${e.date} ${e.time}\nTime used: ${e.mins} min\nListening: ${e.listen} (first try)\nSentences: ${e.build} (first try)\nSpeaking: ${e.rec?"recorded":"not recorded"}${e.text?"\nWritten: "+e.text:""}`}
function receipt(){
 steps(3);const e=R.entry;
 app.innerHTML=`<div class="flate card"><span class="stamp">MISSION COMPLETE</span><h1 style="margin-top:16px">${esc(e.m)}</h1><p class="no">${esc(e.date)} · ${esc(e.time)} · ${e.mins} min</p>
 <div class="facts"><div class="fact"><i>Listening · Lytting</i><strong>${e.listen}</strong></div><div class="fact"><i>Sentences · Setninger</i><strong>${e.build}</strong></div><div class="fact"><i>Speaking · Muntlig</i><strong>${e.rec?"🎤 Yes":"✍️ Written"}</strong></div></div>
 ${recURL?`<p class="lab">Your recording · Opptaket ditt</p><audio controls src="${recURL}"></audio>`:""}
 ${e.text?`<p class="lab">Your sentences · Setningene dine</p><p>${esc(e.text)}</p>`:""}
 <p class="lab">Send this to your teacher · Send dette til læreren</p>
 <textarea id="logt" readonly aria-label="Log">${esc(logText(e))}</textarea>
 <button class="sec" id="copy">Copy · Kopier</button><span class="copied" id="cp"></span>
 <button class="go" id="done">Close · Lukk</button></div>`;
 enter("r"+log.length);
}
function teacherLog(){
 steps(-1);
 app.innerHTML=`<div class="flate card"><h2>Mission log</h2><p class="no">${log.length} missions on this computer</p>
 <table><thead><tr><th>Date</th><th>Mission</th><th>Listen</th><th>Build</th><th>Speak</th><th>Min</th></tr></thead><tbody>
 ${log.slice().reverse().map(e=>`<tr><td>${esc(e.date)}</td><td>${esc(e.m)}</td><td>${esc(e.listen)}</td><td>${esc(e.build)}</td><td>${e.rec?"🎤":"✍️"}</td><td>${esc(e.mins)}</td></tr>`).join("")}</tbody></table>
 <textarea readonly style="margin-top:16px" aria-label="Full log">${esc(log.map(logText).join("\n\n"))}</textarea></div>`;
}
function route(){if(location.hash==="#log")teacherLog();else if(!R)home()}

document.addEventListener("click",ev=>{
 const b=ev.target.closest("button");if(!b)return;
 if(b.dataset.say!==undefined){say(b.dataset.say);return}
 if(b.id==="start")return start();
 if(b.dataset.o!==undefined)return pickOpt(+b.dataset.o);
 if(b.id==="next"){R.li++;R.lt=0;R.opts=null;R.solved=false;if(R.li>=R.m.listen.length){build()}else listen();return}
 if(b.dataset.tile!==undefined){R.line.push(R.pool.splice(+b.dataset.tile,1)[0]);build();return}
 if(b.dataset.back!==undefined){R.pool.push(R.line.splice(+b.dataset.back,1)[0]);build();return}
 if(b.id==="check")return checkBuild();
 if(b.id==="nextb"){R.bi++;R.bt=0;R.pool=null;R.solved=false;if(R.bi>=R.m.build.length)speakView();else build();return}
 if(b.id==="rec")return toggleRec();
 if(b.id==="finish")return finish();
 if(b.id==="copy"){const t=document.getElementById("logt");const ok=()=>{document.getElementById("cp").textContent="✓ Copied";};
  try{navigator.clipboard.writeText(t.value).then(ok,()=>{t.select();document.getElementById("cp").textContent="Selected – press Ctrl+C"})}catch(e){t.select();document.getElementById("cp").textContent="Selected – press Ctrl+C"}return}
 if(b.id==="done"){R=null;history.replaceState(null,"",location.pathname);home();return}
 if(b.dataset.level!==undefined)return setLevel(+b.dataset.level);
});
window.addEventListener("hashchange",()=>{if(!leave())return;route()});
// Et oppdrag som er i gang, forsvinner ikke uten at eleven sier ja
function leave(){if(R&&!R.entry&&!confirm("Stop this mission? You will lose your answers."))return false;if(recorder&&recorder.state==="recording"){recorder.onstop=null;recorder.stop();recorder.stream.getTracks().forEach(t=>t.stop());clearInterval(recTimer)}try{speechSynthesis.cancel()}catch(e){}R=null;return true}
function paintLevel(){document.querySelectorAll("[data-level]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.level===level))}
function setLevel(n){if(!leave())return;level=n;L=LEVELS[n];M=L.M;log=store.get("log",[]);try{localStorage.setItem("solo-level",n)}catch(e){}history.replaceState(null,"",location.pathname);paintLevel();home()}
paintLevel();route();
}
