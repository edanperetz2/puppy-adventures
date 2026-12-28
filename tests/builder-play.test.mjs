import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { builderPlay as bob } from '../dist/builder-play.js';
import { playKey, readPlay, startPlay } from '../dist/play-round.js';
import { playObservation } from '../dist/play-learning.js';
import { itemLabel } from '../dist/learning-parent.js';
import { GAME_KEY, FAMILY_KEY, openAriel } from '../dist/profiles.js';
import { riverEntry } from '../dist/river-adventures.js';
import { CLIPS } from '../dist/content.js';
import { linkedActivity } from '../dist/activity-catalog.js';
import { STICKERS } from '../dist/stickers.js';

const core=new Set(JSON.parse(readFileSync(new URL('../dist/offline-core.json',import.meta.url))));
const game=JSON.stringify({stickers:STICKERS.slice(0,173)});
function storage() {
  const store=new Map([[GAME_KEY,game],[FAMILY_KEY,'unchanged'],[playKey('neta'),'bridge draft']]);
  return openAriel({getItem:key=>store.get(key),setItem:(key,val)=>store.set(key,val)});
}

test('Bob has a bilingual guide link, home entry and an offline scene with a first helmet clue',()=>{
  assert.equal(linkedActivity('#play/bob').route.kind,'bob');
  assert.match(riverEntry(false),/בוב הבנאי/);
  assert.match(riverEntry(true),/data-kind="bob"/);
  for (const name of ['park-horizon','guide-luli']) assert.ok(core.has('./assets/'+name+'.webp'));
  assert.equal(startPlay(storage(),bob).data.tool,'helmet');
  for(const tool of ['hammer','helmet','ladder'])for(const color of ['green','blue','red']) {
    const data={...bob.create(),tool,color};
    assert.ok(bob.valid(data));
    for(let index=0;index<6;index++) {
      const ctx={index,data,solved:false,nikud:false};
      for (const clip of bob.cue(ctx)) {
        assert.ok(CLIPS[clip],clip);
        assert.ok(core.has('./assets/audio/'+clip+'.mp3'),clip);
      }
      assert.doesNotMatch(bob.view(ctx),/undefined|NaN|[\u05b0-\u05bd]/);
    }
  }
});

test('the wall, picture order and decoration resume with the same round, separate from the album and other adventures',()=>{
  for (const [rng,badge] of [[0,'star'],[.4,'heart'],[.99,'bone']]) {
    const store=storage();
    const round=startPlay(store,bob);
    round.data=bob.create(()=>rng);
    const {data}=round;
    const save=()=>store.setItem(playKey('bob'),JSON.stringify(round));
    let solutions=0;
    for(let index=0;index<6;index++) {
      round.index=index;
      round.solved=false;
      const ctx={
        index,data,solved:false,nikud:true,save,
        say(keys){for(const id of [keys].flat()) assert.ok(CLIPS[id] && core.has('./assets/audio/'+id+'.mp3'),id);},
        render(){assert.deepEqual(readPlay(store,bob),round);},
        help(){if(!round.helped.includes(index))round.helped.push(index);},
        solve(){solutions++;ctx.solved=round.solved=true;save();},
      };
      const tap=(action,value)=>bob.act(ctx,action,value);
      tap('pick','invalid');tap('invented');
      assert.equal(solutions,index);
      if(index===1){
        tap('row','remove');
        tap('check');
        assert.equal(data.rows,0);
        assert.equal(solutions,index);
        for(let i=0;i<6;i++)tap('row','add');
        assert.equal(data.rows,5);
        while(data.rows>data.goal)tap('row','remove');
        tap('check');
      }else{
        if(index===0)tap('hint');
        if(index===2)tap('pick','square');
        tap('pick',[data.tool,null,'triangle','י',data.color,badge][index]);
      }
      tap('pick','star');tap('check');
      assert.equal(solutions,index+1);
      assert.deepEqual(startPlay(store,bob),round);
      const evidence=playObservation(bob.id,round);
      if(index===5)assert.equal(evidence,null);
      else {
        assert.equal(evidence.kind,index<=2?'helped':'independent');
        assert.equal(evidence.info.domain,['english','math','math','letters','english'][index]);
        assert.match(itemLabel(evidence.info.item),/בוב הבנאי/);
      }
    }
    assert.equal(data.badge,badge);
    round.done=true;save();
    assert.equal(startPlay(store,bob).id,round.id);
    assert.notEqual(startPlay(store,bob,true).id,round.id);
    assert.equal(store.getItem(playKey('neta')),'bridge draft');
    assert.equal(store.getItem(GAME_KEY),game);
    assert.equal(store.getItem(FAMILY_KEY),'unchanged');
  }
});

test('broken builder drafts cannot inject markup, skip the wall or claim a completed home',()=>{
  const store=storage(), round=startPlay(store,bob);
  for (const change of [{color:'<svg>'},{tool:'other'},{goal:2},{rows:1},{badge:'heart'},{order:[['helmet']]},{hint:1}]){
    store.setItem(playKey('bob'), JSON.stringify({...round,data:{...round.data,...change}}));
    assert.equal(readPlay(store,bob),null);
  }
  for (const change of [{index:2},{index:5,solved:true,done:true}]){
    store.setItem(playKey('bob'),JSON.stringify({...round,...change}));
    assert.equal(readPlay(store,bob),null);
  }
  assert.equal(startPlay(store,bob).index,0);
  assert.equal(store.getItem(GAME_KEY),game);
});
