import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, check, canCheck, newTurn } from '../dist/lesson-engine.js';
import { edit } from '../dist/lesson-board.js';

const task={type:'spell',id:'cat',level:0,goal:[...'חתול'],choices:[...'לחתואבג']};
test('complete answers only, edits are neutral, one outcome per question',()=>{
  const t=newTurn(task);
  for (const i of [5,1,2]) edit(t,'take',i);
  assert.equal(canCheck(t),false);
  assert.equal(check(t),undefined);
  edit(t,'clear');
  for (const i of [1,2,3,0]) edit(t,'take',i);
  assert.equal(check(t).independent,true);
  assert.equal(check(t),undefined);
});
test('rapid guesses do not pass, an example needs a new assisted solution',()=>{
  const t=newTurn(task);
  for(const [i,letter] of [...'אבג'].entries()){
    t.answer=[letter,...'תול']; t.phase='build';
    assert.equal(check(t),undefined);
    assert.equal(check(t),undefined);
    assert.equal(t.attempts.size,i+1);
    assert.equal(t.hint,i>=1);
  }
  assert.equal(t.phase,'model');
  const fresh=newTurn(task,true);
  fresh.answer=task.goal.slice();
  assert.equal(check(fresh).independent,false);
});
test('two sets on the same step, five independent in each, and the latest independent',()=>{
  const sample=series=>advance({level:0,series:''},[...series].map(c=>({level:0,independent:c==='1'})),5);
  assert.equal(sample('111111').level,0);
  assert.equal(sample('111111111110').level,0);
  assert.equal(sample('111111110011').level,0);
  assert.equal(sample('111110110111').level,1);
  assert.equal(advance({level:2,series:'11111111111'},[{level:1,independent:true}],5).level,2);
});
test('correcting a middle tile keeps both neighbors in place and is undoable before Check',()=>{
  for (const q of [task,{type:'match',goal:['a','b','d'],choices:['b','a','d','e']}]) {
    const t=newTurn(q);
    for (const letter of q.goal) edit(t,'take',q.choices.indexOf(letter));
    edit(t,'remove',1);
    assert.equal(canCheck(t),false);
    assert.deepEqual(t.answer,[q.goal[0],null,...q.goal.slice(2)]);
    edit(t,'take',q.choices.length-1);
    edit(t,'undo');
    assert.deepEqual(t.answer,[q.goal[0],null,...q.goal.slice(2)]);
    edit(t,'take',q.choices.indexOf(q.goal[1]));
    assert.equal(check(t).independent,true);
  }
});
test('a reading scene requires all three details and accepts them in any order',()=>{
  const q={type:'scene',initial:[null,null,null],goal:['apple',2,'green'],
    options:[['pear','apple'],[1,2,3],['green','blue']]};
  const t=newTurn(q);
  for(const i of [20,1,12])edit(t,'choose',i);
  assert.equal(check(t),undefined);
  t.phase='build';edit(t,'choose',11);edit(t,'choose',21);
  assert.equal(check(t),undefined);
  t.phase='build';edit(t,'choose',20);
  assert.equal(check(t).independent,false);
  const other=newTurn(q);
  for(const i of [11,20,1])edit(other,'choose',i);
  assert.equal(check(other).independent,true);
});
