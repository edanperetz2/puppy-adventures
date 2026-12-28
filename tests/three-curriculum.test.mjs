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
      t.answer=q.goal.slice();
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
