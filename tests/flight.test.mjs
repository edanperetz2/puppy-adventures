import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { flightPlay as flight, flightEntry, flightCrewView, openFlightCrew } from '../dist/flight-play.js';
import { flightCrew, aircraft } from '../dist/flight-art.js';
import { flightClips, hangarWords, stamps } from '../dist/flight-rules.js';
import { playKey, readPlay, startPlay } from '../dist/play-round.js';
import { findActivities, linkedActivity } from '../dist/activity-catalog.js';
import { playObservation } from '../dist/play-learning.js';
import { itemLabel } from '../dist/learning-parent.js';
import { CLIPS } from '../dist/content.js';
import { GAME_KEY, FAMILY_KEY, openAriel } from '../dist/profiles.js';
import { STICKERS } from '../dist/stickers.js';

const core=new Set(JSON.parse(readFileSync(new URL('../dist/offline-core.json',import.meta.url))));
const album=JSON.stringify({stickers:STICKERS.slice(0,173)});
function storage() {
  const values=new Map([[GAME_KEY,album],[FAMILY_KEY,'unchanged'],[playKey('bob'),'saved doghouse']]);
  return openAriel({getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)});
}
function checkVoice(keys) {
  for(const key of [keys].flat()) {
    assert.ok(CLIPS[key],key);
    assert.ok(core.has('./assets/audio/'+key+'.mp3'),key);
  }
}

test('Super Wings is searchable in both languages, with the whole cast and every prompt offline',()=>{
  assert.equal(linkedActivity('#play/flight').route.kind,'flight');
  for(const query of ['Super Wings','Jett','Dizzy','מטוסי על','דיזי']) {
    assert.ok(findActivities({query}).some(item=>item.id===flight.id),query);
  }
  assert.match(flightEntry(false),/מטוסי על/);
  assert.match(flightEntry(true),/data-kind="flight"/);
  for(const file of ['flight.css','crew-dialog.js','flight-play.js','flight-rules.js','flight-art.js'])assert.ok(core.has('./'+file));
  checkVoice(flightClips);
  const roster=flightCrewView();
  assert.doesNotMatch(roster,/data-play=|data-next-play|data-action=/);
  assert.deepEqual([...roster.matchAll(/data-crew-pick="([^"]+)"/g)].map(m=>m[1]),['jett','donnie','dizzy','jerome','mira','pets']);
  assert.doesNotThrow(()=>openFlightCrew({dataset:{machine:'<img>'}},false,null));
  const data=flight.create(Math.random,true);
  assert.deepEqual([data.recipient,data.goal,data.word,...data.path,data.color],['rabbit',3,'helicopter','mountain','island','blue']);
  const initial=structuredClone(data);
  for(const [index,{id,color,secondColor}] of flightCrew.entries()) {
    checkVoice('en-'+color);
    if(secondColor)checkVoice('en-'+secondColor);
    const ctx={data,index,nikud:false,solved:false};
    const html=flight.view(ctx);
    assert.match(html,new RegExp('data-machine="'+id+'"'));
    assert.doesNotMatch(html,/NaN|undefined|[\u05b0-\u05bd]/);
    checkVoice(flight.cue(ctx));
    const scene=html+roster+aircraft(id,'play');
    const ids=[...scene.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    const defined=new Set(ids);
    assert.equal(ids.length,defined.size);
    for(const [,ref] of scene.matchAll(/url\(#([^)]+)\)/g))assert.ok(defined.has(ref),ref);
  }
  assert.deepEqual(data,initial);
});

test('packing, bilingual hints, two ordered stops and every creative stamp resume independently of the album',()=>{
  for(const rng of [0,.27,.65,.99])for(const stamp of Object.keys(stamps)) {
    const store=storage(),round=startPlay(store,flight);
    round.data=flight.create(()=>rng);
    const {data}=round;
    const save=()=>store.setItem(playKey('flight'),JSON.stringify(round));
    let solves=0;
    for(let index=0;index<6;index++) {
      round.index=index;
      round.solved=false;
      const ctx={
        data,index,solved:false,save,say:checkVoice,render(){},
        help(){if(!round.helped.includes(index))round.helped.push(index);save();},
        solve(){solves++;ctx.solved=round.solved=true;save();},
      };
      const tap=(action,value)=>flight.act(ctx,action,value);
      checkVoice(flight.cue(ctx));
      const before=structuredClone(round);
      tap('pick','<img>');tap('unexpected');tap('pack','-1');
      assert.deepEqual(round,before);
      if(index===0){
        tap('pick',data.animals.find(a=>a!==data.recipient));
        assert.match(flight.view({...ctx,assisted:true}),/suggested/);
        tap('pick',data.recipient);
      }else if(index===1) {
        tap('check');
        for(let n=0;n<5;n++)tap('pack',String(n));
        if(data.goal<5)tap('check');
        assert.equal(solves,1);
        assert.deepEqual(readPlay(store,flight),round);
        while(data.packed.length>data.goal)tap('pack',String(data.packed[0]));
        tap('check');
      }else if(index===2) {
        tap('hint');
        tap('pick',hangarWords[data.word].plain[1]);
      }else if(index===3) {
        tap('pick',data.path[1]);
        assert.equal(data.visited,0);
        tap('pick',data.path[0]);
        tap('pick',data.path[0]);
        assert.equal(data.visited,1);
        assert.deepEqual(readPlay(store,flight),round);
        assert.deepEqual(flight.cue(ctx),['picture-en-choose-picture','picture-en-'+data.path[1]]);
        tap('pick',data.path[1]);
      }else if(index===4)tap('pick',data.color);
      else {tap('hint');tap('pick',stamp);}
      tap('pick','star');tap('check');tap('hint');
      assert.equal(solves,index+1);
      assert.deepEqual(startPlay(store,flight),round);
      const observation=playObservation('flight',round);
      if(index===5)assert.equal(observation,null);
      else {
        assert.equal(observation.kind,index===4?'independent':'helped');
        assert.equal(observation.info.domain,['english','math','letters','english','english'][index]);
        assert.match(itemLabel(observation.info.item),/מטוסי על/);
      }
    }
    assert.equal(data.stamp,stamp);
    assert.deepEqual(round.helped,[0,1,2,3]);
    round.done=true;save();
    const ticket=flight.keepsake({...round,nikud:false});
    assert.match(ticket,/data-action="flight-replay"/);
    assert.match(ticket,new RegExp('chute-'+data.color));
    assert.doesNotMatch(ticket,/[\u05b0-\u05bd]|undefined|NaN/);
    assert.deepEqual(startPlay(store,flight),round);
    assert.notEqual(startPlay(store,flight,true).id,round.id);
    assert.equal(store.getItem(playKey('bob')),'saved doghouse');
    assert.equal(store.getItem(GAME_KEY),album);
    assert.equal(store.getItem(FAMILY_KEY),'unchanged');
  }
});

test('invalid or out-of-order deliveries restart safely without changing other saves',()=>{
  const store=storage(),round=startPlay(store,flight);
  const corrupt=(data,changes={})=>{
    store.setItem(playKey('flight'),JSON.stringify({...round,...changes,data:{...round.data,...data}}));
    assert.equal(readPlay(store,flight),null);
  };
  for(const edit of [{recipient:'<b>'},{word:['airplane']},{letters:['ס','ס','ט']},{packed:[2]},
    {chutes:['blue','yellow','__proto__']},{goal:99},{stamp:'star'},{path:['island','island']},{visited:1}])corrupt(edit);
  corrupt({packed:[1,1]},{index:1});
  corrupt({packed:[-1]},{index:1});
  corrupt({packed:[0,1]},{index:2});
  corrupt({packed:[0,1,2],visited:2},{index:3});
  corrupt({packed:[0,1,2],visited:1},{index:4});
  corrupt({packed:[0,1,2],visited:2},{index:5,solved:true,done:true});
  assert.equal(store.getItem(playKey('bob')),'saved doghouse');
  assert.equal(store.getItem(GAME_KEY),album);
});
