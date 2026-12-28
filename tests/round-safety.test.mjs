import {test} from 'node:test';
import assert from 'node:assert/strict';
import { finishScoredRound, checkpointScoredRound, mergeDraftEdits } from '../dist/round-lifecycle.js';
import { startPlay, storePlay, readPlay } from '../dist/play-round.js';
import { flightPlay } from '../dist/flight-play.js';

test('a story finishes once, including nested callbacks, and preserves the next story',()=>{
  for(const length of [6,10]) {
    const plan={index:length-1,id:'old',state:{resolved:false},at:31};
    const drafts={};
    checkpointScoredRound(plan,drafts,'stories',undefined,false);
    assert.equal(drafts.stories.at,31);
    let calls=0;
    const finish=()=>finishScoredRound(plan,drafts,'stories',(id,n)=>{
      assert.equal(id,'old');
      assert.equal(n,length);
      calls++;
      assert.equal(finish(),null);
      drafts.stories={id:'new'};
      return {sticker:'star'};
    },length,plan.state.resolved);
    assert.equal(finish(),null);
    plan.state.resolved=true;
    assert.equal(finish().sticker,'star');
    checkpointScoredRound(plan,drafts,'stories');
    assert.equal(finish(),null);
    assert.equal(calls,1);
    assert.equal(drafts.stories.id,'new');
  }
});

test('two tabs keep independent paths, later steps, replacements and completed deletions',()=>{
  const a={id:'a',index:1},b={id:'b',index:2};
  const before=JSON.stringify({a,b});
  const advanced={...a,index:2},other={...b,index:4};
  assert.deepEqual(mergeDraftEdits(before,{a:advanced,b},{a,b:other}),{a:advanced,b:other});
  assert.deepEqual(mergeDraftEdits(before,{a:advanced,b},{b:other}),{b:other});
  assert.deepEqual(mergeDraftEdits(before,{b},{a:{id:'c'},b:other}),{a:{id:'c'},b:other});
  assert.deepEqual(mergeDraftEdits(before,{a:advanced,b},{a:{...advanced,index:3},b}).a.index,3);
  assert.equal(mergeDraftEdits(before,{a:advanced,b},{a:{...advanced,state:{resolved:true}},b}).a.state.resolved,true);
  assert.deepEqual(mergeDraftEdits(before,{b},{a,b:other}),{b:other});
});

test('a stale tab cannot overwrite a delivery, completed ticket or explicit replay',()=>{
  const mem=new Map(),s={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)};
  const save=(d,initial)=>storePlay(s,flightPlay,d,initial);
  const first=startPlay(s,flightPlay);
  assert.ok(save(first,true));
  const stale=structuredClone(first);
  first.index=1;
  assert.ok(save(first));
  assert.equal(save(stale),false);
  Object.assign(first.data,{packed:[0,1,2],visited:2,stamp:'heart'});
  Object.assign(first,{index:5,solved:true,done:true});
  assert.ok(save(first));
  assert.equal(save(stale),false);
  assert.deepEqual(readPlay(s,flightPlay),first);
  const again=startPlay(s,flightPlay,true);
  assert.ok(save(again,true));
  assert.equal(save(first),false);
  assert.deepEqual(readPlay(s,flightPlay),again);
});
