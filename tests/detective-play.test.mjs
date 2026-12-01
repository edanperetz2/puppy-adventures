import test from 'node:test';
import assert from 'node:assert/strict';
import { detectivePlay as game } from '../dist/detective-play.js';
import { WORDS, CLIPS } from '../dist/content.js';
import { startPlay, readPlay, playKey } from '../dist/play-round.js';
import { playObservation } from '../dist/play-learning.js';
import { freshProgress, finishSession } from '../dist/engine.js';

const words=new Map(WORDS.map(w=>[w.id,w]));
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
test('a postcard earns its sticker and counts six activity steps while recording writing as practice',()=>{
  const before=freshProgress();
  const {progress,sticker}=finishSession(before,'letters',0,null,6);
  assert.ok(sticker);assert.equal(progress.sessions,1);assert.equal(progress.stars,6);
  assert.equal(progress.skills.letters.correct,6);
  assert.deepEqual(progress.letterPractice,before.letterPractice);
  const round={data:{animal:'cat',mode:'trace'},index:4,helped:[],id:'writing-test'};
  assert.equal(playObservation('postcard',round).kind,'practice');
  assert.equal(playObservation('postcard',{...round,index:2}),null);
});
test('all six pictures have a unique target, one incorrect detail and a real new transfer scene',()=>{
  for(let run=1;run<=150;run++){
    const data=game.create(rng(run),run===1);assert.ok(game.valid(data));
    const scenes=data.cases.map(q=>words.get(q.target).scene);assert.equal(new Set(scenes.map(s=>s.object)).size,6);
    assert.notEqual(scenes[0].anchor,scenes[5].anchor);assert.notEqual(scenes[0].position,scenes[5].position);
    for(const [index,q] of data.cases.entries()){
      const correct=words.get(q.target),wrong=words.get(q.wrong);
      assert.deepEqual(Object.keys(correct.scene).filter(k=>correct.scene[k]!==wrong.scene[k]),[q.field==='animal'?'object':q.field]);
      assert.ok(CLIPS['he-'+q.target]);assert.equal(game.heading({data,index,nikud:false}),correct.he);
      if(q.field!=='position')assert.equal(new Set(q.options).size,2);
      assert.ok(!index||q.field!==data.cases[index-1].field);
    }
  }
});
test('draft creation and replay write only through their own storage key and ignore damaged drafts',()=>{
  const saved=new Map([['puppy-adventures-v1','100 earned stickers'],['puppy-adventures-family-v1','linked fixture']]);
  const storage={getItem:k=>saved.get(k)??null};const round=startPlay(storage,game);
  saved.set(playKey(game.id),JSON.stringify(round));assert.deepEqual(readPlay(storage,game),round);
  const bad={...round,id:'',data:{}};saved.set(playKey(game.id),JSON.stringify(bad));assert.equal(readPlay(storage,game),null);
  assert.equal(saved.get('puppy-adventures-v1'),'100 earned stickers');assert.equal(saved.get('puppy-adventures-family-v1'),'linked fixture');
});
