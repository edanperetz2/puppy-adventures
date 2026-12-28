import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { netaPlay, basketPlay, riverEntry } from '../dist/river-adventures.js';
import { riverStories } from '../dist/river-story.js';
import { playKey, readPlay, startPlay } from '../dist/play-round.js';
import { playObservation } from '../dist/play-learning.js';
import { itemLabel } from '../dist/learning-parent.js';
import { CLIPS } from '../dist/content.js';
import { openAriel, GAME_KEY, FAMILY_KEY } from '../dist/profiles.js';
import { linkedActivity } from '../dist/activity-catalog.js';
import { SESSION_LENGTH } from '../dist/adventure.js?v=2.2.2-six';

function fixture() {
  const values = new Map([[GAME_KEY,'old game'],[FAMILY_KEY,'old album']]);
  return openAriel({ getItem:k=>values.get(k), setItem:(k,v)=>values.set(k,v) });
}

const core = new Set(JSON.parse(readFileSync(new URL('../dist/offline-core.json', import.meta.url))));
const games = [netaPlay,basketPlay];

test('both story links and the scene are available without a family connection', () => {
  const entry = riverEntry(false);
  for(const game of games) {
    assert.equal(linkedActivity('#play/'+game.id).route.kind,game.id);
    assert.ok(entry.includes('data-kind="'+game.id+'"'));
    assert.equal(riverStories[game.id].length,SESSION_LENGTH);
  }
  assert.ok(core.has('./assets/neta.webp') && core.has('./assets/neta-meadow.webp'));
  assert.doesNotMatch(entry,/[\u05b0-\u05bd]/);
});

for (const game of games) {
  test(game.id+' saves individual touches, retries safely and only scores learning steps', () => {
    const storage=fixture();
    const round=startPlay(storage,game);
    const save=()=>storage.setItem(playKey(game.id),JSON.stringify(round));
    const clips=[];
    let solutions=0;
    for(let i=0;i<SESSION_LENGTH;i++) {
      round.index=i;
      round.solved=false;
      const data=round.data;
      const ctx={
        data,index:i,nikud:false,buddy:'dog',solved:false,save,
        help(){if(!round.helped.includes(i)) round.helped.push(i);},
        render(){assert.deepEqual(readPlay(storage,game),round);},
        solve(){solutions++; round.solved=ctx.solved=true; save();},
        say(keys){clips.push(...[keys].flat());},
      };
      assert.doesNotMatch(game.view(ctx),/[\u05b0-\u05bd]|undefined/);
      assert.match(game.view(ctx),/river-passenger/);
      clips.push(...game.cue(ctx));
      const click=(action,value)=>game.act(ctx,action,String(value));
      const choose=id=>click('pick',id);
      choose(-1);
      click('invalid',0);
      assert.equal(solutions,i);
      if(i===2) {
        click('place',0);
        click('check');
        assert.equal(solutions,i);
        click('place',0);
        assert.deepEqual(data.picked,[]);
        for(let j=0;j<data.goal;j++) click('place',j);
        click('check');
      } else if(i===5 && game===netaPlay) {
        choose(2);
        assert.equal(data.bolts,0);
        choose(0); choose(0);
        assert.equal(data.bolts,1);
        choose(1); choose(2);
      } else {
        if (i===0) choose(1);
        if (i===3) click('hint');
        choose(i===3 ? data.pair[0] : i===5 ? 2 : 0);
      }
      choose(0); click('check');
      assert.equal(solutions,i+1);
      assert.deepEqual(startPlay(storage,game),round);
      assert.match(game.view(ctx),/success/);
      const result=playObservation(game.id,round);
      if (game===basketPlay && i===5) {
        assert.equal(result,null);
        assert.equal(data.treat,2);
      } else {
        assert.equal(result.info.domain,riverStories[game.id][i].domain);
        assert.ok(itemLabel(result.info.item).includes(riverStories[game.id][i].label));
        assert.equal(result.kind,round.helped.includes(i)?'helped':'independent');
      }
    }
    assert.deepEqual(round.helped,game===netaPlay?[0,2,3,5]:[0,2,3]);
    for(const clip of clips) {
      assert.ok(CLIPS[clip],clip);
      assert.ok(core.has('./assets/audio/'+clip+'.mp3'),clip);
    }
    round.done=true;
    save();
    assert.equal(startPlay(storage,game).id,round.id);
    assert.notEqual(startPlay(storage,game,true).id,round.id);
    assert.equal(storage.getItem(GAME_KEY),'old game');
    assert.equal(storage.getItem(FAMILY_KEY),'old album');
  });
}

test('story orders are stable, include each answer once and a corrupt draft cannot finish a game', () => {
  const storage=fixture();
  for (const game of games) {
    for(const n of [0,.4,.8,.99]) {
      const d=game.create(()=>n);
      assert.ok(game.valid(d));
      assert.equal(d.goal,3+Math.floor(n*3));
      for(const order of d.order)assert.deepEqual([...order].sort(),[0,1,2]);
    }
    const round=startPlay(storage,game);
    for (const change of [{pair:[1,1]}, {picked:[0,0]}, {goal:'4'}, {treat:7}, {hint:4}, {order:[]}, {bolts:1}]) {
      storage.setItem(playKey(game.id),JSON.stringify({...round,data:{...round.data,...change}}));
      assert.equal(readPlay(storage,game),null);
    }
    storage.setItem(playKey(game.id),JSON.stringify({...round,index:5,solved:true,done:true}));
    assert.equal(readPlay(storage,game),null);
    assert.equal(startPlay(storage,game).index,0);
  }
});
