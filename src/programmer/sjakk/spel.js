import { Chess } from './chess.js'
import { piece } from './brikker.js'
const $ = id => document.getElementById(id)
const names={p:'bonde',r:'tårn',n:'springar',b:'løpar',q:'dronning',k:'konge'}
const lessons=[
 ['Bonden',null,'e2e4','Bonden går eitt felt fram. Første gongen kan han gå to. Flytt bonden frå e2 til e4.'],
 ['Springaren',null,'g1f3','Springaren hoppar over andre brikker i ein L. Gå to felt fram og eitt til venstre frå g1 til f3.'],
 ['Løparen','7k/p7/8/8/8/8/8/2B4K','c1g5','Løparen går på skrå og held seg på same farge. Flytt han frå c1 til g5.'],
 ['Tårnet','7k/8/p7/8/8/8/8/R6K','a1a6','Tårnet går rett langs rader og linjer. Slå den svarte bonden på a6 med tårnet på a1.'],
 ['Dronninga','7k/8/8/8/8/8/8/3Q3K','d1d5','Dronninga kan gå som eit tårn eller ein løpar. Flytt henne frå d1 til d5.'],
 ['Kongen','7k/p7/8/8/8/8/8/4K3','e1f2','Kongen går eitt felt i alle retningar, men aldri til eit felt som er truga. Gå frå e1 til f2.'],
 ['Sjakkmatt','7k/8/5KQ1/8/8/8/8/8','g6g7','Sjakk betyr at kongen er truga. Flytt dronninga til g7. Kongen din vernar henne, og svart har ingen utveg.']
]
const bokmal={
 'Spel':'Spill','Vanskegrad':'Vanskelighetsgrad','Nybegynnar':'Nybegynner','Øvd':'Viderekommen',
 'Kjeldekode':'Kildekode','Du spelar med kvit':'Du spiller med hvit',
 'Sjakkmatt – Stockfish vann':'Sjakkmatt – Stockfish vant','Sjakkmatt – du vann!':'Sjakkmatt – du vant!',
 'Stockfish tenkjer …':'Stockfish tenker …','Motoren stoppa. Prøv igjen.':'Motoren stoppet. Prøv igjen.',
 'Vel eit markert felt':'Velg et markert felt','Prøv trekket i oppgåva':'Prøv trekket i oppgaven',
 'Vel ny brikke':'Velg ny brikke','Spel eit parti':'Spill et parti','Ingen trekk enno':'Ingen trekk ennå',
 'Springaren':'Springeren','Løparen':'Løperen','Dronninga':'Dronningen',
 'springar':'springer','løpar':'løper','Springar':'Springer','Løpar':'Løper','kvit':'hvit'
}
const instructionsNB=[
  "Bonden går ett felt fram. Første gang kan den gå to. Flytt bonden fra e2 til e4.",
  "Springeren hopper over andre brikker i en L. Gå to felt fram og ett til venstre fra g1 til f3.",
  "Løperen går på skrå og holder seg på samme farge. Flytt den fra c1 til g5.",
  "Tårnet går rett langs rader og linjer. Slå den svarte bonden på a6 med tårnet på a1.",
  "Dronningen kan gå som et tårn eller en løper. Flytt den fra d1 til d5.",
  "Kongen går ett felt i alle retninger, men aldri til et felt som er truet. Gå fra e1 til f2.",
  "Sjakk betyr at kongen er truet. Flytt dronningen til g7. Kongen din beskytter den, og svart har ingen utvei."
]
const language=$('language')
try{if(localStorage.getItem('sjakk-language')==='nb')language.value='nb'}catch{}
const t=text=>language.value==='nb'?(bokmal[text]??text):text
let lastNote
function applyLanguage(){
 document.querySelector('.sj').lang=language.value
 $('play').lastChild.textContent=t('Spel')
 $('levelLabel').firstChild.textContent=t('Vanskegrad')
 level.options[0].text=t('Nybegynnar')
 level.options[1].text=t('Øvd')
 document.querySelector('.sj footer a:nth-child(2)').textContent=t('Kjeldekode')
 render(lastNote)
}
language.onchange=()=>{
 try{localStorage.setItem('sjakk-language',language.value)}catch{}
 applyLanguage()
}
let game=new Chess(), lesson=-1, puzzle, solved=false, selected='', goal='', worker, busy=false, failed=false
const action=$('action'), original=action.innerHTML, level=$('level')
const learning=()=>lesson>=0
const current=()=>learning()?puzzle:game
const message=s=>$('message').textContent=t(s)
function render(note){
 lastNote=note
 if(learning()){
  $('heading').textContent=t(lessons[lesson][0])
  $('lesson').textContent=language.value==='nb'?instructionsNB[lesson]:lessons[lesson][3]
 }else $('sub').textContent=t('Du spelar med kvit')
 const g=current(), last=g.history({verbose:true}).at(-1)
 const legal=selected?g.moves({square:selected,verbose:true}):[]
 const result=g.isCheckmate()?(g.turn()==='w'?'Sjakkmatt – Stockfish vann':'Sjakkmatt – du vann!'):g.isDraw()?'Remis':''
 message(note|| (learning()?solved?(lesson===6?'Sjakkmatt!':'Rett trekk!'):'Prøv på brettet':result|| (busy?'Stockfish tenkjer …':failed?'Motoren stoppa. Prøv igjen.':g.inCheck()?'Sjakk! Ditt trekk':'Ditt trekk')))
 $('hint').disabled=busy||solved||(!learning()&&g.isGameOver())
 $('undo').disabled=learning()?!solved:!last
 $('undo').lastChild.textContent=learning()?'Prøv igjen':'Angre'
 $('hint').lastChild.textContent=failed?'Prøv igjen':'Hint'
 const board=$('board')
 board.replaceChildren()
 for(let i=0;i<64;i++){
  const x=i%8,y=i>>3,file='abcdefgh'[x],rank=8-y,s=file+rank,p=g.get(s)
  const b=document.createElement('button')
  b.className=[(x+y)%2?'dark':'',[last?.from,last?.to].includes(s)?'last':'',selected===s?'selected':'',goal===s?'goal':'',legal.some(m=>m.to===s)?p?'capture target':'target':''].join(' ')
  b.dataset.square=s
  b.setAttribute('aria-label',s+(p?' '+(p.color==='w'?t('kvit')+' ':'svart ')+t(names[p.type]):''))
  b.innerHTML=(p?piece(p):'')+(x?'':'<em>'+rank+'</em>')+(y===7?'<span>'+file+'</span>':'')
  b.onclick=()=>choose(s)
  board.append(b)
 }
 if(learning()){
  action.disabled=!solved
  action.textContent=lesson===6?t('Spel eit parti'):'Neste øving'
 }else{
  const moves=$('moves')
  moves.innerHTML=game.history().reduce((html,san,i)=>html+(i%2?'':'<div><span>'+(1+i/2)+'.</span>')+'<b>'+san+'</b>'+(i%2?'</div>':''),'')||t('Ingen trekk enno')
  moves.scrollTop=moves.scrollHeight
 }
}
function ask(title,options,callback){
 const d=document.querySelector('.sj dialog')
 d.querySelector('h2').textContent=t(title)
 const box=d.querySelector('div')
 box.replaceChildren()
 for(const [key,label] of Object.entries(options)){
  const b=document.createElement('button')
  b.value=key;b.textContent=t(label);box.append(b)
 }
 d.returnValue=''
 d.onclose=()=>{if(d.returnValue)callback(d.returnValue)}
 d.showModal()
}
function choose(s){
 const g=current()
 if(busy||solved||(!learning()&&g.isGameOver())||g.turn()!=='w')return
 goal=''
 if(g.get(s)?.color==='w'){
  selected=s===selected?'':s
  return render()
 }
 const from=selected
 if(!from)return
 const move=g.moves({square:from,verbose:true}).find(m=>m.to===s)
 if(!move)return render('Vel eit markert felt')
 if(learning()&&from+s!==lessons[lesson][2])return render('Prøv trekket i oppgåva')
 function finish(promotion){
  g.move({from,to:s,promotion})
  selected=''
  if(learning())solved=true
  render()
  if(!learning()&&!g.isGameOver())search()
 }
 if(move.promotion)ask('Vel ny brikke',{q:'Dronning',r:'Tårn',b:'Løpar',n:'Springar'},finish)
 else finish()
}
function stop(){
 worker?.terminate()
 worker=null;busy=failed=false
}
function search(hint=false){
 const reuse=worker
 failed=false
 busy=true
 selected=goal=''
 render()
 const strength=level.selectedIndex
 const w=worker=reuse||new Worker('./stockfish-19-'+(strength===3?'':'lite-')+'single.js')
 const send=s=>w.postMessage(s)
 function configure(){
  send("setoption name Skill Level value "+(hint?20:[0,6,15,20][strength]))
  send("isready")
 }
 function error(){
  if(worker!==w)return
  stop();failed=true;render()
 }
 w.onerror=error
 w.onmessage=({data})=>{
  if(worker!==w)return
  if(data==='uciok'){
   configure()
  }else if(data==='readyok'){
   send('position startpos moves '+game.history({verbose:true}).map(m=>m.lan).join(' '))
   send('go movetime '+(hint?600:[200,400,850,3000][strength]))
  }else if(data.startsWith('bestmove ')){
   const m=data.split(' ')[1]
   if(!game.moves({verbose:true}).some(v=>v.lan===m))return error()
   busy=false
   if(hint)showHint(m)
   else{game.move(m);render()}
  }
 }
 if(reuse)configure()
 else send("uci")
}
function showHint(m){
 selected=m.slice(0,2);goal=m.slice(2,4)
 render('Prøv '+selected+' → '+goal)
}
$('hint').onclick=()=>learning()?showHint(lessons[lesson][2]):search(game.turn()==='w')
$('undo').onclick=()=>{
 if(learning())return setMode(lesson)
 stop();selected=goal=''
 game.undo()
 if(game.turn()==='b')game.undo()
 render()
}
function setMode(n){
 stop()
 lesson=n;solved=false;selected=goal=''
 $('play').setAttribute('aria-pressed',!learning())
 $('learn').setAttribute('aria-pressed',learning())
 $('levelLabel').hidden=$('history').hidden=learning()
 $('lesson').hidden=!learning()
 action.disabled=false;action.innerHTML=original
 if(learning()){
  const [,fen]=lessons[n]
  puzzle=fen?new Chess(fen+' w - - 0 1'):new Chess()
  $('sub').textContent='Øving '+(n+1)+' av '+lessons.length
 }else{
  $('heading').textContent='Stockfish 19'
  if(game.turn()==='b'&&!game.isGameOver())return search()
 }
 render()
}
$('play').onclick=()=>{if(learning())setMode(-1)}
$('learn').onclick=()=>{if(!learning())setMode(0)}
level.onchange=()=>setMode(-1)
action.onclick=()=>{
 if(learning()){setMode(lesson===lessons.length-1?-1:lesson+1);window.scrollTo(0,0);return}
 const reset=()=>{game=new Chess();setMode(-1)}
 if(game.history().length&&!game.isGameOver())ask('Starte på nytt?',{yes:'Nytt parti','':'Avbryt'},reset)
 else reset()
}
applyLanguage()
