import {test} from 'node:test';
import assert from 'node:assert/strict';
import {LEVELS} from '../src/levels.js';
import {prepareLevel,initialState,transition,solve,isComplete,rating} from '../src/engine.js';

for(const [i,raw] of LEVELS.entries()){
  test('Chapter '+(i+1)+' is solvable and all petals can be restored',()=>{
    const level=prepareLevel(raw);
    const solution=solve(level);assert.ok(solution?.length);
    let state=initialState(level);
    for(const step of solution){
      const res=transition(level,state,step.dx,step.dy);
      assert.ok(res.ok);state=res.state;
    }
    assert.ok(isComplete(level,state));
    assert.equal(state.pigment,0);
    assert.equal(state.moves,solution.length);
    assert.equal(rating(state.moves,solution.length),3);
  });
}
const fixture=prepareLevel({map:['#########','#SryObwP#','#.......#','#########']});
test('Wall and diagonal moves are rejected',()=>{
 const s=initialState(fixture);assert.equal(transition(fixture,s,0,-1).ok,false);assert.equal(transition(fixture,s,1,1).ok,false);
});
test('Pigment wells mix colours and matching petal consumes pigment',()=>{
 let s=initialState(fixture);s=transition(fixture,s,1,0).state;assert.equal(s.pigment,1);
 s=transition(fixture,s,1,0).state;assert.equal(s.pigment,3);
 s=transition(fixture,s,1,0).state;assert.equal(s.pigment,0);assert.equal(s.restored,1);
});
test('Wrong pigment does not open a petal',()=>{
 const level=prepareLevel({map:['#####','#SrG#','#####']});
 const s=transition(level,initialState(level),1,0).state;
 assert.equal(transition(level,s,1,0).ok,false);
});
test('Wash fountain clears a pigment and duplicate sources do not change a mix',()=>{
 const level=prepareLevel({map:['#######','#SrrwG#','#######']});
 let s=initialState(level);s=transition(level,s,1,0).state;s=transition(level,s,1,0).state;
 assert.equal(s.pigment,1);s=transition(level,s,1,0).state;assert.equal(s.pigment,0);
});
