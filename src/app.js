import { LEVELS } from './levels.js';
import { COLORS, PIGMENTS, DIRECTIONS, prepareLevel, initialState, transition, solve, isComplete, rating } from './engine.js';
import { playSfx } from './sfx.js';

const $=id=>document.getElementById(id);
const board=$('board'), status=$('status'), help=$('help-dialog'), result=$('result-dialog');
const levels=LEVELS.map(prepareLevel);
const pars=levels.map(level=>solve(level)?.length ?? 0);
const budgetFor=i=>pars[i]+12+i*3;
const storeKey='chroma-progress-v1';
let saved={};
try { saved=JSON.parse(localStorage.getItem(storeKey)||'{}') || {}; } catch {}
if(typeof saved!=='object'||Array.isArray(saved)) saved={};
let index=0,level,state,history=[],trail=new Map(),hintIndex=-1,tiles=[],sound=false,finished=false,failed=false;
try { sound=localStorage.getItem('chroma-sound')==='on'; } catch {}
const ingredientMasks=[1,2,4];
const chapterNames=['First bloom','Garden','Spring','Crossroads','Grand rangoli'];
const recipeName=mask=>ingredientMasks.filter(p=>mask&p).map(p=>COLORS[p].name).join(' + ');
const dot=mask=>'<span class="dot" style="--c:'+COLORS[mask].hex+'" aria-label="'+COLORS[mask].name+'">'+COLORS[mask].code+'</span>';
const isRestored=t=>Boolean(state.restored&(1<<t.id));
function setStatus(message,style=''){status.textContent=message;status.className='status '+style}
function saveProgress(){try{localStorage.setItem(storeKey,JSON.stringify(saved))}catch{}}
function renderChapters(){
  $('chapters').innerHTML=levels.map((l,i)=>{
    const best=saved[i], stars=best?.stars||0;
    return '<button class="chapter-btn" data-chapter="'+i+'" aria-current="'+(index===i)+'" aria-label="Chapter '+(i+1)+': '+l.title+(stars?', '+stars+' stars':'')+'"><span class="chapter-num">'+String(i+1).padStart(2,'0')+'</span><div style="min-width:0"><strong>'+chapterNames[i]+'</strong><div class="chapter-stars">'+(stars?'★'.repeat(stars)+'☆'.repeat(3-stars):'☆☆☆')+'</div></div></button>';
  }).join('');
  $('progress-summary').textContent=levels.filter((_,i)=>saved[i]?.stars).length+' / '+levels.length+' complete';
}
function createBoard(){
  board.style.setProperty('--cols',level.width);board.innerHTML='';
  tiles=level.map.map((t,i)=>{
    const tile=document.createElement('button');tile.type='button';tile.dataset.cell=i;
    if(t==='#'){tile.tabIndex=-1;tile.setAttribute('aria-hidden','true');tile.disabled=true;}
    board.append(tile);return tile;
  });
}
function renderBoard(){
  const x=state.pos%level.width,y=Math.floor(state.pos/level.width);
  tiles.forEach((tile,i)=>{
    const t=level.map[i],p=PIGMENTS[t],goal=level.byIndex.get(i);
    const adjacent=Math.abs(i%level.width-x)+Math.abs(Math.floor(i/level.width)-y)===1;
    const restored=goal&&isRestored(goal);
    const classes=['tile'];
    let content='',label='Floor',tint='';
    if(t==='#'){classes.push('wall');label='Wall';}
    else if(p){classes.push('source');tint=COLORS[p].hex;content='<span class="source-powder">'+COLORS[p].code+'</span>';label=COLORS[p].name+' powder well';}
    else if(goal){classes.push('target');tint=COLORS[goal.mask].hex;content='<span class="petal">✿<small>'+COLORS[goal.mask].code+'</small></span>';label=COLORS[goal.mask].name+' rangoli petal'+(restored?', restored':'');if(restored)classes.push('restored');}
    else if(t==='w'){classes.push('water');content='<span class="fountain" aria-hidden="true">◉</span>';label='Wash fountain';}
    else {classes.push('floor');if(trail.has(i)){classes.push('trail');tile.style.setProperty('--trail',COLORS[trail.get(i)].hex);}}
    if(adjacent&&t!=='#')classes.push('reachable');
    if(i===hintIndex)classes.push('hint');
    if(i===state.pos){
      classes.push('player');tile.style.setProperty('--player',state.pigment?COLORS[state.pigment].hex:'#f7c878');
      content+='<span class="player-icon" aria-hidden="true">✦</span>';label='You are here: '+label;
    }
    if(tint)tile.style.setProperty('--tint',tint);
    tile.className=classes.join(' ');
    if(tile.innerHTML!==content)tile.innerHTML=content;
    if(t!=='#'){
      tile.tabIndex=adjacent?0:-1;
      tile.setAttribute('aria-label',label+', row '+(Math.floor(i/level.width)+1)+', column '+(i%level.width+1));
    }
  });
}
function renderPanel(){
  const mix=COLORS[state.pigment], restored=level.targets.filter(isRestored).length;
  $('mix-orb').style.setProperty('--mix',mix.hex);$('mix-name').textContent=mix.name;
  $('mobile-mix').textContent='Pouch: '+mix.name; $('mobile-mix').style.setProperty('--mix',mix.hex);
  $('mix-hint').textContent=state.pigment===0?'Step on a pigment well.':state.pigment===7?'Wash or undo this muddy mix.':recipeName(state.pigment);
  $('ingredients').innerHTML=ingredientMasks.map(p=>'<div class="ingredient '+(p&state.pigment?'has':'')+'" style="--c:'+COLORS[p].hex+'">'+dot(p)+COLORS[p].name+'</div>').join('');
  $('goals').innerHTML=level.targets.map(t=>'<div class="goal '+(isRestored(t)?'complete':'')+'" style="--c:'+COLORS[t.mask].hex+'"><span class="goal-icon" aria-hidden="true">✿</span><b>'+COLORS[t.mask].name+'</b><span class="recipe-inline">'+recipeName(t.mask)+'</span><span class="check" aria-label="'+(isRestored(t)?'Restored':'Not restored')+'">'+(isRestored(t)?'✓':'○')+'</span></div>').join('');
  $('goal-count').textContent=restored+' / '+level.targets.length;
  $('goal-progress').style.width=(restored/level.targets.length*100)+'%';
  const remaining=budgetFor(index)-state.moves;
  $('moves-left').textContent=remaining;$('moves-left').parentElement.classList.toggle('low',remaining<=5);
  $('par').textContent='Par '+pars[index]+' moves';
  $('undo').disabled=!history.length||finished;$('hint').disabled=finished||failed;
}
function render(){renderBoard();renderPanel()}
function load(i){
  index=i;level=levels[i];state=initialState(level);history=[];trail=new Map();hintIndex=-1;finished=false;failed=false;
  if(result.open)result.close();
  $('chapter-count').textContent='CHAPTER '+String(i+1).padStart(2,'0');
  $('place').textContent=level.place;$('chapter-title').textContent=level.title;$('story').textContent=level.story;
  renderChapters();createBoard();render();setStatus(level.lesson);
}
function emitParticles(cell,mask){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const container=$('particles'), bounds=container.getBoundingClientRect(), cb=tiles[cell].getBoundingClientRect();
  const cx=cb.x+cb.width/2-bounds.x,cy=cb.y+cb.height/2-bounds.y;
  for(let i=0;i<19;i++){
    const el=document.createElement('span'),angle=i*Math.PI*2/19,dist=24+Math.random()*42;
    el.className='particle';el.style.cssText='left:'+cx+'px;top:'+cy+'px;--dx:'+Math.cos(angle)*dist+'px;--dy:'+Math.sin(angle)*dist+'px;--color:'+COLORS[mask].hex;
    container.append(el);setTimeout(()=>el.remove(),700);
  }
}
function complete(){
  finished=true;const stars=rating(state.moves,pars[index]),old=saved[index];
  if(!old||stars>old.stars||(stars===old.stars&&state.moves<old.moves)) saved[index]={stars,moves:state.moves};
  saveProgress();renderChapters();renderPanel();
  const last=index===levels.length-1;
  $('result-symbol').textContent='✿';$('result-eyebrow').textContent=last?'GRAND RANGOLI RESTORED':'CHAPTER COMPLETE';
  $('result-title').textContent=last?'Holi is alive again!':'Colour restored!';
  $('result-text').textContent='You restored '+level.targets.length+' '+(level.targets.length===1?'petal':'petals')+' in '+state.moves+' moves. '+(stars===3?'A brilliant route!':'Try a shorter route for more stars.');
  $('result-stars').innerHTML='★'.repeat(stars)+'<span class="unearned">'+'★'.repeat(3-stars)+'</span>';
  $('result-next').textContent=last?'Return to first chapter →':'Next chapter →';$('result-replay').textContent='Play again';
  result.showModal();
}
function outOfMoves(){
  failed=true;renderPanel();
  $('result-symbol').textContent='☾';$('result-eyebrow').textContent='OUT OF MOVES';$('result-title').textContent='A fresh start?';
  $('result-text').textContent='Your colours can still return. Undo the last move or restart this courtyard.';
  $('result-stars').textContent='';$('result-next').textContent='Restart chapter';$('result-replay').textContent='Undo last move';result.showModal();
}
function move(dx,dy){
  if(finished||failed||help.open||result.open)return;
  const res=transition(level,state,dx,dy);
  if(!res.ok){setStatus(res.message,'warn');return;}
  const previous=state, oldMask=state.pigment;
  history.push({state,trail:new Map(trail)});
  if(oldMask)trail.set(state.pos,oldMask);
  state=res.state;hintIndex=-1;
  render();playSfx(res.event,sound);
  if(res.event==='restore'){
    const target=level.byIndex.get(state.pos);emitParticles(state.pos,target.mask);
    setStatus(COLORS[target.mask].name+' petal restored! Your pouch is empty.','good');
  } else if(res.event==='collect'){
    emitParticles(state.pos,state.pigment);setStatus(state.pigment===7?'All three pigments make a muddy mix. Wash or undo.':COLORS[state.pigment].name+' is in your pouch.',state.pigment===7?'warn':'good');
  } else if(res.event==='wash')setStatus('Your pouch is clean. Collect fresh colours.','good');
  else if(previous.pigment===7)setStatus('Wash your muddy mixture or undo.','warn');
  else setStatus(level.lesson);
  if(isComplete(level,state)) complete();
  else if(state.moves>=budgetFor(index))outOfMoves();
}
function undo(){
  if(!history.length||finished)return;
  const last=history.pop();state=last.state;trail=last.trail;failed=false;hintIndex=-1;render();setStatus('Undid the last move.');
}
function hint(){
  if(finished||failed)return;
  const path=solve(level,state);
  if(!path||path.length===0){setStatus('No route from this mixture. Undo or restart.','warn');return;}
  if(state.moves+path.length>budgetFor(index)){setStatus('Not enough moves left for a solution. Undo or restart.','warn');return;}
  const step=path[0];hintIndex=state.pos+step.dx+step.dy*level.width;renderBoard();
  setStatus('Hint: move '+step.name+' (shortest path: '+path.length+' more moves).','good');
}
function updateSound(){$('sound-btn').setAttribute('aria-pressed',String(sound));$('sound-label').textContent=sound?'Sound on':'Sound off';}
$('sound-btn').addEventListener('click',()=>{sound=!sound;try{localStorage.setItem('chroma-sound',sound?'on':'off')}catch{}updateSound();playSfx('collect',sound)});
$('chapters').addEventListener('click',e=>{const btn=e.target.closest('[data-chapter]');if(btn)load(Number(btn.dataset.chapter));});
board.addEventListener('click',e=>{
  const tile=e.target.closest('[data-cell]');if(!tile)return;
  const pos=Number(tile.dataset.cell),dx=pos%level.width-state.pos%level.width,dy=Math.floor(pos/level.width)-Math.floor(state.pos/level.width);
  if(Math.abs(dx)+Math.abs(dy)===1)move(dx,dy);else if(pos!==state.pos)setStatus('Select an adjacent tile to move.','warn');
});
document.querySelectorAll('[data-dir]').forEach(btn=>btn.addEventListener('click',()=>{const dir=DIRECTIONS.find(d=>d.name===btn.dataset.dir);move(dir.dx,dir.dy);}));
$('undo').addEventListener('click',undo);$('restart').addEventListener('click',()=>load(index));$('hint').addEventListener('click',hint);
$('help-btn').addEventListener('click',()=>help.showModal());$('close-help').addEventListener('click',()=>help.close());$('help-play').addEventListener('click',()=>help.close());
result.addEventListener('cancel',e=>e.preventDefault());
$('result-next').addEventListener('click',()=>{result.close();load(failed?index:(index+1)%levels.length);});
$('result-replay').addEventListener('click',()=>{result.close();if(failed)undo();else load(index);});
document.addEventListener('keydown',e=>{
  if(help.open||result.open||e.metaKey||e.ctrlKey||e.altKey)return;
  const key=e.key.toLowerCase();
  const keys={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};
  if(keys[key]){e.preventDefault();const dir=DIRECTIONS.find(d=>d.name===keys[key]);move(dir.dx,dir.dy);}
  else if(key==='z'){e.preventDefault();undo();}
  else if(key==='r'){e.preventDefault();load(index);}
  else if(key==='h'){e.preventDefault();hint();}
});
$('recipes').innerHTML=[{a:1,b:2,c:3},{a:1,b:4,c:5},{a:2,b:4,c:6}].map(r=>'<div class="recipe">'+dot(r.a)+'<span>+</span>'+dot(r.b)+'<span>=</span>'+dot(r.c)+'<strong>'+COLORS[r.c].name+'</strong></div>').join('');
updateSound();load(0);
