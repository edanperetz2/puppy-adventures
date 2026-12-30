import test from 'node:test';
import assert from 'node:assert/strict';
import { planRound, check, newTurn, matching } from '../dist/lesson-engine.js';
import { hebrewBanks } from '../dist/lesson-hebrew.js';
import { readingScenes } from '../dist/lesson-readings.js';
import { board, visual, edit } from '../dist/lesson-board.js';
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
test('every Hebrew letter, including final forms, has ink strokes opposite a print label in both directions',()=>{
  const letters=[...'אבגדהוזחטיכלמנסעפצקרשתךםןףץ'];
  for (const reverse of [true,false]) {
    for (const letter of letters) {
      const t=newTurn(matching([letter],'he',reverse));
      const [targets,pieces]=board(t).split('class="pair-pieces"');
      const [ink,print]=reverse?[targets,pieces]:[pieces,targets];
      assert.ok(ink.includes(`class="word-handwriting" role="img" aria-label="${letter}"`));
      assert.match(ink,/<path d="/);
      assert.ok(print.includes(`<bdi lang="he">${letter}</bdi>`));
      assert.doesNotMatch(print,/word-handwriting/);
    }
  }
});

test('handwriting always rehearses both directions before words, with pointing confined to print',()=>{
  const hand=hebrewBanks.hand;
  for (let level=0;level<=hand.max;level++) for (const nikud of [true,false]) {
    const {questions}=planRound(hand,level,{nikud});
    for (const [index,q] of questions.entries()) {
      if (index<2 || level<2) {
        assert.equal(q.type,'match');
        assert.ok(q.goal.every(x=>x.length===1));
      }
      if (q.type==='match') {
        assert.equal(q.reverse,index%2===1);
        assert.equal((board(newTurn(q)).match(/class="word-handwriting"/g)||[]).length,q.goal.length);
        assert.deepEqual(q.labels.map(w=>w.replace(/\p{M}/gu,'')),q.goal);
        if (q.goal[0].length>1 && nikud) assert.ok(q.labels.every(x=>/\p{M}/u.test(x)));
      }
    }
  }
  const reading=hand.make(3,{nikud:true},4);
  assert.match(visual(reading,newTurn(reading)),/class="word-handwriting"/);
});

import { englishBanks } from '../dist/lesson-english.js';
test('English letter rounds alternate drag direction and never switch to words',()=>{
  const bank=englishBanks.case;
  for (let level=0;level<=bank.max;level++) {
    const {questions}=planRound(bank,level,{});
    for (const [i,q] of questions.entries()) {
      assert.equal(q.reverse,i%2===1);
      assert.ok(q.goal.every(x=>/^[a-z]$/.test(x)));
      assert.equal(new Set(q.choices).size,q.goal.length);
      assert.deepEqual(q.labels,q.goal.map(c=>c.toUpperCase()));
      const [targets,pieces]=board(newTurn(q)).split('class="pair-pieces"');
      for (const c of q.goal) {
        assert.ok(targets.includes(`<bdi lang="en">${q.reverse?c:c.toUpperCase()}</bdi>`));
        assert.ok(pieces.includes(`<bdi lang="en">${q.reverse?c.toUpperCase():c}</bdi>`));
      }
    }
  }
});

test('English starts with familiar targets and pictures and keeps a warm-up on later visits',()=>{
  const pets=['dog','cat','fish','mouse'];
  const colors=['red','blue','green','yellow','orange','pink'];
  const {listen,decode}=englishBanks;
  for (const [i,q] of planRound(listen,0,{}).questions.entries()){
    const pool=i===1||i===4?colors:pets;
    assert.equal(q.required,true);
    assert.equal(q.goal.length,1);
    assert.equal(q.choices.length,3);
    assert.ok(q.choices.every(x=>pool.includes(x)));
  }
  for (const [i,q] of planRound(decode,0,{}).questions.entries()){
    assert.ok(!q.required);
    assert.equal(q.choices.length,3);
    assert.match(q.word,/^(dog|cat|sun|hen|pig|fox|red)$/);
    if (i<2) {
      assert.match(q.word,/^(dog|cat)$/);
      assert.ok(q.choices.every(x=>pets.includes(x)));
    }
  }
  for (let level=1;level<=listen.max;level++) {
    assert.ok(pets.includes(listen.make(level,{},0).id));
    assert.ok(colors.includes(listen.make(level,{},1).id));
    assert.match(decode.make(level,{},0).word,/^(dog|cat)$/);
  }
  assert.equal(listen.make(listen.max,{},2).goal.length,3);
  assert.equal(decode.make(decode.max,{},2).goal.length,2);
});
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
test('stories include all five kinds, including fair sharing',()=>{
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
});

test('count rods and stars to 100 with the same numeric keypad as addition',()=>{
  for(const mathMax of [5,10,20,100]) for(const level of [0,1,2]){
    for(let i=0;i<20;i++) for(const q of planRound(mathBanks.place,level,{mathMax}).questions){
      assert.ok(q.rods>=0 && q.rods<=10 && q.stars>=0 && q.stars<10);
      const total=q.rods*10+q.stars;
      assert.ok(total<=mathMax);
      assert.equal(q.solution,total);
      const t=newTurn(q);
      const html=board(t);
      assert.equal(html.match(/class="place-rod"/g)?.length||0,q.rods);
      assert.equal(html.match(/<i><\/i>/g)?.length||0,10*q.rods);
      assert.equal(html.match(/<svg /g)?.length||0,q.stars);
      assert.doesNotMatch(html,/data-edit="(trade|minus|add)"|<strong>/);
      assert.match(html,/class="lesson-pad"/);
      assert.deepEqual(t.answer,[]);
      for(const d of String(total)) edit(t,'take',Number(d));
      assert.equal(check(t).independent,true);
      assert.ok(board(t).includes(`<strong>${q.rods*10} + ${q.stars} = ${total}</strong>`));
    }
  }
  const hundred=mathBanks.place.make(2,{mathMax:100},5);
  assert.deepEqual(hundred.goal,['1','0','0']);
  assert.equal(hundred.rods,10);
  const guided=newTurn(hundred,true);
  assert.match(board(guided),/<output[^>]*><strong>100 \+ 0 = \?<\/strong><\/output>/);
  edit(guided,'take',1);
  assert.match(board(guided),/<strong>100 \+ 0 = 1<\/strong>/);
  guided.phase='model';
  assert.match(board(guided),/<strong>100 \+ 0 = 100<\/strong>/);
});
