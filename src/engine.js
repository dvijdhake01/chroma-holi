/** Pure game rules, shared by the UI, hint search and tests. */
export const PIGMENTS = { r: 1, y: 2, b: 4 };
export const TARGETS = { R: 1, Y: 2, B: 4, O: 3, G: 6, P: 5 };
export const COLORS = [
  { name: 'Empty', hex: '#b2a7c1', code:'—' },
  { name: 'Red', hex: '#ff5375', code:'R' },
  { name: 'Yellow', hex: '#ffd45b', code:'Y' },
  { name: 'Orange', hex: '#ff9950', code:'O' },
  { name: 'Blue', hex: '#6b9dff', code:'B' },
  { name: 'Purple', hex: '#bf8bff', code:'P' },
  { name: 'Green', hex: '#59dc9b', code:'G' },
  { name: 'Muddy mix', hex: '#aa867e', code:'M' },
];
export const DIRECTIONS = [
  {dx:0,dy:-1,name:'up'}, {dx:-1,dy:0,name:'left'},
  {dx:0,dy:1,name:'down'}, {dx:1,dy:0,name:'right'},
];
export function prepareLevel(level) {
  const width=level.map[0].length, height=level.map.length;
  if (level.map.some(row=>row.length!==width)) throw new Error('Uneven level map');
  const map=level.map.join('').split('');
  const start=map.indexOf('S');
  const targets=map.map((t,i)=>({tile:t,index:i})).filter(({tile})=>TARGETS[tile]).map(({tile,index},id)=>({index,mask:TARGETS[tile],id}));
  return {...level,width,height,map,start,targets,byIndex:new Map(targets.map(t=>[t.index,t])),goal:(1<<targets.length)-1};
}
export function initialState(level) { return { pos:level.start, pigment:0, restored:0, moves:0 }; }
export function isComplete(level,state){ return state.restored===level.goal; }
export function transition(level,state,dx,dy) {
  if (Math.abs(dx)+Math.abs(dy)!==1) return {ok:false,message:'Move one tile at a time.'};
  const x=state.pos%level.width+dx,y=Math.floor(state.pos/level.width)+dy;
  if(x<0||x>=level.width||y<0||y>=level.height) return {ok:false,message:'Stay inside the courtyard.'};
  const pos=y*level.width+x, tile=level.map[pos];
  if(tile==='#') return {ok:false,message:'A wall blocks this path.'};
  let pigment=state.pigment,restored=state.restored,event='move';
  const target=level.byIndex.get(pos);
  if(target && !(restored&(1<<target.id))){
    if(pigment!==target.mask) return {ok:false,message:'This petal needs '+COLORS[target.mask].name.toLowerCase()+'.'};
    restored|=1<<target.id; pigment=0; event='restore';
  } else if(PIGMENTS[tile]){
    const next=pigment|PIGMENTS[tile];
    if(next!==pigment) event='collect';
    pigment=next;
  } else if(tile==='w'){
    if(pigment) event='wash';
    pigment=0;
  }
  return {ok:true,state:{pos,pigment,restored,moves:state.moves+1},event};
}
/** Breadth-first search over positions, pigment masks and restored petals. */
export function solve(level,start=initialState(level)){
  if(isComplete(level,start)) return [];
  const key=s=>s.pos+'|'+s.pigment+'|'+s.restored;
  const source=key(start), prev=new Map([[source,null]]), queue=[start];
  for(let head=0;head<queue.length;head++){
    const current=queue[head], from=key(current);
    for(const direction of DIRECTIONS){
      const res=transition(level,current,direction.dx,direction.dy);
      if(!res.ok) continue;
      const next=res.state, k=key(next);
      if(prev.has(k)) continue;
      prev.set(k,{from,direction});
      if(isComplete(level,next)){
        const result=[]; let n=k;
        while(n!==source){ const p=prev.get(n); result.push(p.direction); n=p.from; }
        return result.reverse();
      }
      queue.push(next);
    }
  }
  return null;
}
export function rating(moves,par){ return moves<=par+3 ? 3 : moves<=par+9 ? 2 : 1; }
