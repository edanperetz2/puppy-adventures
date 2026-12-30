import test from 'node:test';
import assert from 'node:assert/strict';
import { advance, check, canCheck, newTurn, matching } from '../dist/lesson-engine.js';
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
test('correcting a middle spelling tile keeps both neighbors in place and is undoable',()=>{
  const t=newTurn(task);
  for (const letter of task.goal) edit(t,'take',task.choices.indexOf(letter));
  edit(t,'remove',1);
  assert.equal(canCheck(t),false);
  assert.deepEqual(t.answer,[task.goal[0],null,...task.goal.slice(2)]);
  edit(t,'take',task.choices.length-1);
  edit(t,'undo');
  assert.deepEqual(t.answer,[task.goal[0],null,...task.goal.slice(2)]);
  edit(t,'take',task.choices.indexOf(task.goal[1]));
  assert.equal(check(t).independent,true);
});

test('drag and tap pair explicit targets in any order. Undo, removal and moving a tile keep the others intact',()=>{
  const q=matching(['a','b','d'],'en',false,['A','B','D']);
  const t=newTurn(q);
  const piece=v=>q.choices.indexOf(v);
  for (const i of [0,1,2]) edit(t,'pick',i);
  assert.equal(canCheck(t),false);
  assert.deepEqual(t.answer,[null,null,null]);
  edit(t,'pair',2,piece('d'));
  edit(t,'pick',piece('a'));
  edit(t,'pair',0);
  assert.deepEqual(t.answer,['a',null,'d']);
  edit(t,'pair',1,piece('b'));
  assert.equal(canCheck(t),true);
  edit(t,'pair',1);
  assert.deepEqual(t.answer,['a',null,'d']);
  assert.equal(canCheck(t),false);
  edit(t,'undo');
  assert.deepEqual(t.answer,q.goal);
  edit(t,'pair',1,piece('a'));
  assert.deepEqual(t.answer,['b','a','d']);
  assert.equal(t.attempts.size,0);
  edit(t,'undo');
  assert.deepEqual(t.answer,q.goal);
  assert.equal(check(t).independent,true);
});
test('a wrong board cannot be checked twice. A corrected board is practice, not independent work',()=>{
  const q=matching(['א','ב','ד'],'he',true);
  const t=newTurn(q);
  for (const i of [0,1,2])edit(t,'pair',i,q.choices.indexOf(q.goal[2-i]));
  assert.equal(check(t),undefined);
  assert.equal(t.attempts.size,1);
  t.phase='build';
  assert.equal(canCheck(t),false);
  edit(t,'pair',2,q.choices.indexOf('ד'));
  assert.equal(check(t).independent,false);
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
