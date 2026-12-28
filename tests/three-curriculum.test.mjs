import test from 'node:test';
import assert from 'node:assert/strict';
import { planRound, check, newTurn } from '../dist/lesson-engine.js';
import { hebrewBanks } from '../dist/lesson-hebrew.js';
import { readingScenes } from '../dist/lesson-readings.js';
import { board, visual } from '../dist/lesson-board.js';
import { CLIPS } from '../dist/content.js';
import { lessonSpeech } from '../dist/lesson-voice.js';

function exercise(banks,settings={nikud:true,englishMax:100,mathMax:100}){
  for (const [key,bank] of Object.entries(banks)) for(let i=0;i<=bank.max;i++) {
    const {questions}=planRound(bank,i,settings);
    assert.equal(questions.length,6);
    for(const q of questions) {
      const t=newTurn(q);
      for (const clip of q.voice||[]) assert.ok(CLIPS[clip]||lessonSpeech[clip],clip);
      for (const html of [visual(q,t),board(t)]) assert.doesNotMatch(html,/undefined|NaN/);
      if (q.choices) {
        const pool=q.choices.slice();
        for (const v of q.goal) {
          assert.ok(pool.includes(v),key+' '+q.id);
          pool.splice(pool.indexOf(v),1);
        }
      }
      t.answer=q.goal.slice(); t.history=[q.initial];
      assert.equal(check(t).independent,true);
    }
  }
}

test('Hebrew prompts are pointed, span five or six words and use a complete scene',()=>{
  for (const [item,count,color,prompt] of readingScenes) {
    assert.match(prompt,/[\u05b0-\u05bd]/);
    assert.ok([5,6].includes(prompt.split(' ').length),prompt);
    assert.ok(item && color && count>=1 && count<=4);
  }
  for(let i=0;i<6;i++) exercise(hebrewBanks);
});
import { englishBanks } from '../dist/lesson-english.js';
test('every spoken number has audio and is gated by the parent range',()=>{
  for(let n=1;n<=100;n++) {
    const clip=n<=20?CLIPS['en-'+n]:lessonSpeech['heard-'+n];
    assert.equal(clip.lang,'en-US');
  }
  for (const englishMax of [10,20,100]) {
    exercise(englishBanks,{englishMax});
    for(let i=0;i<12;i++) for(const q of planRound(englishBanks.hear,i,{englishMax}).questions){
      assert.ok(+q.id>0 && +q.id<=englishMax);
    }
  }
  for(let i=0;i<200;i++){
    const q=englishBanks.decode.make(0);
    assert.match(q.word,/^[a-z]{3}$/);
    assert.notEqual(q.word,'sign');
  }
});
import { mathBanks, equation } from '../dist/lesson-math.js';
import { edit } from '../dist/lesson-board.js';
test('math respects every parent range, carries, negatives and keypad order',()=>{
  for (const mathMax of [5,10,20,100]) {
    exercise(mathBanks,{mathMax});
    for(let step=0;step<120;step++){
      const lvl=step%6;
      for(const q of planRound(mathBanks.add,lvl,{mathMax}).questions){
        assert.ok(q.a+q.b<=mathMax && q.a>=1 && q.b>=1);
        if(!lvl) assert.ok(q.b<10);
        if(q.level===4) assert.ok(q.a%10+q.b%10<10);
        if(q.level===5) assert.ok(q.a%10+q.b%10>=10);
      }
      for(const q of planRound(mathBanks.subtract,lvl,{mathMax}).questions){
        assert.ok(q.a<=20 && q.a>=q.b);
      }
    }
  }
  for(const [a,b,c] of [[7,5,12],[24,3,27],[28,2,30],[28,4,32],[28,17,45],[90,10,100],[15,-3,12],[13,-3,10],[13,-6,7],[8,-8,0]]){
    const t=newTurn(equation(a,Math.abs(b),b>=0?'+':'−'));
    for (const d of String(c)) edit(t,'take',Number(d));
    assert.equal(check(t).independent,true);
  }
});
test('stories include all five kinds, including fair sharing. Trades conserve quantity.',()=>{
  const {questions}=planRound(mathBanks.story,0,{mathMax:10});
  assert.equal(new Set(questions.map(q=>q.kind)).size,5);
  const share=newTurn({...questions.find(q=>q.type==='plates'),a:6,b:3,goal:[2,2,2],initial:[0,0,0]});
  for (const i of [0,1,2,0,1])edit(share,'add',i);
  assert.equal(check(share),undefined);
  edit(share,'add',0);
  assert.equal(check(share),undefined);
  assert.equal(share.attempts.size,1);
  edit(share,'undo'); edit(share,'add',2); share.phase='build';
  assert.equal(check(share).independent,false);
  const t=newTurn(mathBanks.place.make(2,{mathMax:100},5));
  assert.deepEqual(t.answer,[0,10,0]);
  edit(t,'trade',1);
  assert.deepEqual(t.answer,[1,0,0]);
  assert.equal(check(t).independent,true);
});
