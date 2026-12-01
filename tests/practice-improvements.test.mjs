import test from 'node:test';
import assert from 'node:assert/strict';
import { addDirectorTurn, directStory, directorView } from '../dist/story-director.js';
import { actOutSteps,actOutPrompt } from '../dist/act-out.js';
import { storyReviewQuestion, revisitCaption } from '../dist/story-practice.js';
import { createSession } from '../dist/engine.js';
import { packRound, unpackRound } from '../dist/session-state.js';
import { questionLearning } from '../dist/learning.js';
import { seeded, newJourney, cleanJourney, journeyQuestions } from '../dist/journey.js';
import { differingGlyph, markedWord, wordFormOption } from '../dist/word-form-view.js';

test('each six-step story supports changing position repeatedly and checking it in a fresh picture after reopening', () => {
  for (let seed=1; seed<=50; seed++) {
    const rng = seeded(seed);
    const questions = createSession('hebrew',{reading:'sentences'},rng);
    for (const index of actOutSteps(questions)) Object.assign(questions[index],{actOut:true,prompt:actOutPrompt(questions[index].word)});
    addDirectorTurn(questions,[],rng);
    const index = questions.findIndex(q=>q.director), follow = questions.findIndex(q=>q.followDirector);
    assert.ok(index>=0 && follow>index);
    const q = questions[index], check=questions[follow];
    assert.notEqual(q.word.scene.object,check.word.scene.object);
    assert.notEqual(q.word.scene.anchor,check.word.scene.anchor);
    const start = q.word.id;
    for (const id of [...q.options.map(w=>w.id),start]) {
      assert.ok(directStory(questions,index,id));
      assert.equal(q.word.scene.position,check.word.scene.position);
      assert.ok(directorView(q,true).includes(q.word.pointed.split(' ').at(-2)));
    }
    const restored=unpackRound(packRound({mission:'hebrew',key:'hebrew:sentences',reading:'sentences',id:crypto.randomUUID(),
      questions,index,resolved:true,attempted:[],helped:[],counted:[],observed:[]}));
    assert.ok(restored?.resolved && restored.questions[index].director);
    assert.equal(restored.questions[follow].direction,'picture-sentence');
    assert.equal(restored.questions[follow].answer,check.answer);
    assert.equal(questionLearning(q).item,'story:direct:position');
    assert.ok(questionLearning(check).item.startsWith('caption:'));
    if (index>0) {
      const review = storyReviewQuestion(questions,0,'position',rng);
      assert.ok(!review || ![index,follow].includes(review.slot));
    }
  }
});

test('a later visit revisits a missed location in a different caption and retains three readable choices',()=>{
  const rng=seeded(45), questions=createSession('hebrew',{reading:'captions'},rng);
  const previous=questions.map(q=>q.word.id), now=Date.now();
  revisitCaption(questions,previous,{'story-place:caption:under':{helped:1,last:now-2*86400000}},rng,now);
  assert.equal(questions[4].word.scene.position,'under');
  assert.ok(!previous.includes(questions[4].word.id));
  assert.equal(questions[4].options.length,3);
  assert.ok(questions[4].options.some(w=>w.scene.position!=='under'));
});

test('unassisted encounters on different days unlock a two-word combination with one clear difference',()=>{
  for (const level of ['word-pictures','picture-words']) {
    const play = items => journeyQuestions(cleanJourney(newJourney('english',level,items,{rng:seeded(3)})));
    const once={independent:1,seen:1,days:['2026-11-30']};
    const twice={...once,independent:2,days:['2026-11-30','2026-12-01']};
    for (const record of [once,{...twice,days:['2026-12-01']},{...twice,independent:0,helped:4}]) {
      assert.ok(play({'english:single:red':record,'english:single:ball':twice}).every(q=>q.target.kind==='word'));
    }
    const stocks={'english:single:red':twice,['english:'+level+':ball']:twice};
    let round=play(stocks);
    assert.equal(round.length,6); assert.ok(round.every(q=>q.choices.length===2));
    const pair=round.find(q=>q.target.kind==='phrase');
    assert.equal(pair.answer,'red-ball');
    assert.ok(pair.choices.every(c=>c.noun==='ball'));
    stocks[pair.key]=once;
    round=play(stocks);
    assert.ok(round[4].choices.every(c=>c.color==='red'));
    assert.equal(round[5].target.kind,'word');
    for (const id of ['blue','yellow']) stocks['english:single:'+id]=twice;
    for (const id of ['red-ball','blue-ball','yellow-ball']) stocks['english:'+level+':'+id]={...twice,seen:2};
    round=play(stocks);
    assert.equal(round[4].target.kind,'sentence');
    assert.ok(['is-red-ball','is-blue-ball','is-yellow-ball'].includes(round[4].answer));
    assert.ok(round.filter(q=>q.target.kind==='sentence').length===1);
  }
});

test('letter comparison preserves Hebrew marks and draws an underline at the matching handwritten glyph',()=>{
  assert.equal(differingGlyph('ארנב','ארנק'),3);
  assert.equal(differingGlyph('מִיקְס','מוֹטוֹר'),1);
  assert.equal(differingGlyph('CAT','CAR'),2);
  assert.equal(differingGlyph('CART','CAR'),3);
  assert.match(markedWord('מִיקְס',1),/מִ<u class="letter-clue">י<\/u>קְס/);
  assert.match(wordFormOption({plain:'ארנב'},'hebrew',3),/letter-clue-line/);
  assert.match(wordFormOption({plain:'CAT'},'english',2),/ca<u class="letter-clue">t<\/u>/);
});
