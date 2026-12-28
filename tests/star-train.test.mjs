import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trainGames, trainEntry } from '../dist/train-play.js';
import { trainClips, signs, animals, letterClips, lit } from '../dist/train-rules.js';
import { playKey, readPlay, startPlay } from '../dist/play-round.js';
import { playObservation } from '../dist/play-learning.js';
import { itemLabel } from '../dist/learning-parent.js';
import { GAME_KEY, FAMILY_KEY, openAriel } from '../dist/profiles.js';
import { STICKERS } from '../dist/stickers.js';
import { CLIPS } from '../dist/content.js';
import { hasArt } from '../dist/art.js';
import { linkedActivity, findActivities } from '../dist/activity-catalog.js';

const core=new Set(JSON.parse(readFileSync(new URL('../dist/offline-core.json',import.meta.url))));
const album=JSON.stringify({stickers:STICKERS.slice(0,173)});
function fixture() {
  const values=new Map([[GAME_KEY,album],[FAMILY_KEY,'unchanged'],[playKey('bob'),'saved doghouse']]);
  return openAriel({getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)});
}
function recorded(key) {
  assert.ok(CLIPS[key],String(key));
  assert.ok(core.has('./assets/audio/'+key+'.mp3'),key);
}
const all=Object.values(trainGames);

test('all stations can be found from the guide, use familiar art and work with the starter audio',()=>{
  for(const game of all){
    const activity=linkedActivity('#play/'+game.id);
    assert.equal(activity.route.kind,game.id);
    assert.ok(activity.sticker && hasArt(game.icon));
    for(const query of ['רכבת הכוכבים','star train'])assert.ok(findActivities({query}).includes(activity));
  }
  for(const key of trainClips)recorded(key);
  for(const id of Object.keys(animals))assert.ok(hasArt(id));
  for(const [id,[plain]] of Object.entries(signs)){
    assert.ok(hasArt(id));
    for (const c of plain)recorded(letterClips[c]);
  }
  for(const path of ['train.css','train-art.js','train-play.js','train-rules.js','assets/guide-luli.webp'])assert.ok(core.has('./'+path));
});

test('the illustrated train resumes the last touched station, or heads for the first unfinished stop',()=>{
  const map=drafts=>trainEntry(false,'sticker-0106',game=>drafts[game.id]);
  const featured=drafts=>map(drafts).match(/class="rail-depart"[^>]*data-kind="([^"]+)"/)[1];
  const a={done:true,started:true,at:70};
  const b={started:true,at:55,index:3};
  assert.equal(featured({}),'train-animals');
  assert.equal(featured({'train-animals':a,'train-signs':{at:80}}),'train-lights');
  assert.equal(featured({'train-animals':a,'train-lights':b,'train-signs':{...b,at:56}}),'train-signs');
  assert.match(map({'train-lights':b}),/צעד 4 מתוך 6/);
  assert.match(map({}),/מילים/);
  assert.doesNotMatch(map({}),/[\u05b0-\u05bd]|undefined/);
});

for (const game of all) {
  test(game.id+' keeps individual taps, errors and hints across a reload without touching an album',()=>{
    for (const max of [5,10,20]) {
      const store=fixture();
      const r=startPlay(store,game,false,max);
      const save=()=>store.setItem(playKey(game.id),JSON.stringify(r));
      const check=()=>{save();assert.deepEqual(readPlay(store,game),r);};
      let solutions=0;
      assert.equal(r.data.limit,Math.min(max,10));
      for(let i=0;i<6;i++){
        r.index=i;
        r.solved=false;
        const s=r.data.steps[i];
        const ctx={index:i,data:r.data,solved:false,nikud:false,save,
          say(keys){for(const key of [keys].flat())recorded(key);},
          render:check,
          help(){if(!r.helped.includes(i))r.helped.push(i);},
          solve(){r.solved=ctx.solved=true;solutions++;check();},
        };
        const press=(action,slot)=>game.act(ctx,action,String(slot));
        const tap=slot=>press('board',slot);
        check();
        for(const key of game.cue(ctx))recorded(key);
        assert.doesNotMatch(game.view(ctx),/undefined|NaN|[\u05b0-\u05bd]/);
        for (const n of [-1,'',60,'__proto__','01'])tap(n);
        assert.deepEqual(s.picked,[]);
        if(i===2)press('hint');
        if(s.tiles){
          if(i===3){
            tap(s.tiles.findIndex(t=>t!==s.targets[0]));
            assert.ok(s.hint);
            assert.deepEqual(s.picked,[]);
          }
          for (const [j,item] of s.targets.entries()){
            const id=s.tiles.findIndex((t,k)=>item===t&&!s.picked.includes(k));
            tap(id);tap(id); // The same tile cannot satisfy a repeated letter.
            assert.equal(s.picked.length,j+1);
            check();
          }
        }else{
          assert.ok(s.goal<=max);
          if(i===3){press('check');assert.ok(s.hint);}
          tap(0);tap(0);
          assert.equal(lit(s),s.fixed);
          for(let n=0;n<s.goal-s.fixed;n++)tap(n);
          assert.equal(lit(s),s.goal);
          assert.equal(solutions,i);
          press('check');
        }
        press('hint');press('check');tap(0);
        assert.equal(solutions,i+1);
        const {info,kind}=playObservation(game.id,r);
        assert.equal(info.domain,game.domain);
        assert.equal(kind,i===2||i===3?'helped':i<2&&game.domain==='hebrew'?'practice':'independent');
        assert.match(itemLabel(info.item),/רכבת/);
        assert.equal(info.eventId,r.id+':play:'+i);
      }
      r.done=true;check();
      assert.deepEqual(startPlay(store,game),r);
      assert.notEqual(startPlay(store,game,true).id,r.id);
      assert.deepEqual(r.helped,[2,3]);
      assert.equal(store.getItem(GAME_KEY),album);
      assert.equal(store.getItem(FAMILY_KEY),'unchanged');
      assert.equal(store.getItem(playKey('bob')),'saved doghouse');
    }
  });
}

test('boards are solvable with unique targets and the order survives a saved round',()=>{
  for(const random of [()=>0,()=>.52,()=>.999]){
    const animals=trainGames['train-animals'].create(random);
    assert.deepEqual(animals.steps.map(s=>s.targets.length),[1,1,1,2,2,2]);
    assert.equal(new Set(animals.steps.flatMap(s=>s.targets)).size,9);
    const words=trainGames['train-signs'].create(random);
    for(const s of words.steps){
      assert.equal(s.targets.join(''),signs[s.id][0]);
      assert.notDeepEqual(s.tiles,s.targets);
      assert.deepEqual([...s.tiles].sort(),[...s.targets].sort());
    }
    assert.equal(new Set(words.steps.map(s=>s.id)).size,6);
  }
});

test('a malformed ticket cannot skip a stop, replay a tile, inject a sign or fabricate a completed light puzzle',()=>{
  const store=fixture();
  for(const game of all) {
    const original=startPlay(store,game);
    const broken=change=>{
      const r=structuredClone(original);
      change(r,r.data.steps[0]);
      store.setItem(playKey(game.id),JSON.stringify(r));
      assert.equal(readPlay(store,game),null);
    };
    broken(r=>r.index=1);
    broken(r=>r.solved=true);
    broken(r=>r.data.steps.pop());
    broken(r=>r.data.steps[2].picked=[0]);
    broken((r,s)=>s.picked=[0,0]);
    broken((r,s)=>s.picked=[-1]);
    broken((r,s)=>s.hint=true);
    if(game.domain==='math'){
      broken((r,s)=>s.goal=s.fixed);
      broken((r,s)=>s.fixed=-1);
    }else{
      broken((r,s)=>s.tiles[0]='<svg>');
      broken((r,s)=>s.targets[0]='<svg>');
      broken((r,s)=>s.targets=[]);
      if(game.domain==='hebrew')broken((r,s)=>s.id='__proto__');
    }
  }
});
