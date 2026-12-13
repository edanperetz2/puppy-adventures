import test from 'node:test';
import assert from 'node:assert/strict';
import { STICKERS, stickerDefinition } from '../dist/stickers.js';
import { stickerGame, crossedTargets, otherSticker } from '../dist/sticker-game.js';
import { createStickerStage } from '../dist/sticker-stage.js';
import { playScenery, treasureIcon } from '../dist/sticker-world.js';

test('every earned ID has an illustrated scene and a playable subject in both Hebrew modes',()=>{
  const scenes = new Set(),tokens=new Set();
  for (const id of STICKERS) {
    const definition=stickerDefinition(id);
    const game=stickerGame(id);
    assert.equal(game.index,definition.index);
    assert.equal(game.motif,definition.motif);
    assert.equal(game.name,definition.name);
    assert.ok(game.travel);
    assert.match(game.task,/\p{M}/u);
    const plain=stickerGame(id,0,false);
    assert.doesNotMatch(plain.caption+plain.item+plain.task,/\p{M}/u);
    assert.doesNotMatch(plain.item+plain.task,/undefined/);
    tokens.add(game.token);
    scenes.add(game.theme);
  }
  assert.equal(scenes.size,20);
  assert.equal(tokens.size,14);
  for(const theme of scenes) assert.doesNotMatch(playScenery(theme),/undefined|NaN|<image/);
  for(const token of tokens) assert.match(treasureIcon(token),/<(?:path|circle) /);
  assert.equal(stickerGame('dog').token,'bone');
  assert.equal(stickerGame('rocket').token,'star');
  assert.equal(stickerGame('sticker-0129').token,'note');
  assert.equal(stickerGame('unknown'),null);
});

test('the targets have separated hit areas, below the title and above the speech bubble',()=>{
  const rounds=Array.from({length:4},(_,i)=>stickerGame('dog',i).positions);
  assert.equal(new Set(rounds.map(p=>JSON.stringify(p))).size,4);
  for (const points of rounds) {
    assert.equal(points.length,3);
    points.forEach(([x,y],i)=>{
      assert.ok(x>=.12 && x<=.88 && y>=.12 && y<=.76);
      assert.ok(Math.hypot(.5-x,.51-y)>.32);
      for (const [u,v] of points.slice(i+1)) assert.ok(Math.hypot(u-x,v-y)>.28);
    });
  }
});

test('a tap and a fast drag detect each crossed item once in the direction of travel',()=>{
  const row=[[.83,.25],[.17,.20],[.5,.81]];
  assert.deepEqual(crossedTargets(row,[.1,.2],[.9,.2],.12),[1,0]);
  assert.deepEqual(crossedTargets(row,[.9,.2],[.1,.2],.12),[0,1]);
  assert.deepEqual(crossedTargets(row,[.5,.81],[.5,.81],.12),[2]);
  assert.deepEqual(crossedTargets(row,[.1,.2],[.5,.2],.12),[1]);
  assert.deepEqual(crossedTargets(row,[.1,.5],[.95,.5],.12),[]);
});

test('surprises are chosen only from the existing collection, even with non-sequential rewards',()=>{
  const album=Object.freeze(['dog','sticker-0901','star','sticker-0001']);
  assert.equal(otherSticker(album,'dog',()=>0),'sticker-0901');
  assert.equal(otherSticker(album,'dog',()=>.999),'star');
  assert.equal(otherSticker(['dog','sticker-0054','cat'],'dog',()=>0),'cat');
  assert.equal(otherSticker(['dog','sticker-0054'],'dog',()=>0),'sticker-0054');
  assert.equal(otherSticker(['dog'],'dog'),undefined);
  assert.equal(otherSticker([],'dog'),undefined);
  const stage=createStickerStage({});
  // No document or audio should be needed to reject an unearned entry.
  stage.open({dataset:{sticker:'cat'}},album,{});
  stage.open({dataset:{sticker:'sticker-0001'}},album,{});
  stage.close();
});

test('a 173-sticker album stays byte-for-byte unchanged through replays and switches',()=>{
  const owned=Object.freeze(STICKERS.slice(0,173));
  const before=JSON.stringify(owned);
  for(const id of owned){
    for(let n=0;n<6;n++) {
      const {positions}=stickerGame(id,n);
      assert.equal(positions.length,3);
      const next=otherSticker(owned,id,()=>n/6);
      assert.ok(owned.includes(next) && next!==id);
    }
  }
  assert.equal(JSON.stringify(owned),before);
});
