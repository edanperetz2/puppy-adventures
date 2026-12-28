import test from 'node:test';
import assert from 'node:assert/strict';
import { openAriel, GAME_KEY, FAMILY_KEY } from '../dist/profiles.js';
import { readShelf, togglePick, shelfPage, SHELF_KEY } from '../dist/sticker-shelf.js';
import { STICKERS, stickerPage } from '../dist/stickers.js';

const earned = Object.freeze(STICKERS.slice(0,173));
function sample(){
  const store = new Map([[GAME_KEY,'saved progress'],[FAMILY_KEY,'original album']]);
  return openAriel({getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)});
}

test('favorites do not modify progress or family state and only use existing earned sticker IDs', () => {
  const storage = sample();
  assert.equal(togglePick(storage,earned,STICKERS[173],'favorite'),false);
  for (const id of earned.slice(0,24)) assert.ok(togglePick(storage,earned,id,'favorite'));
  let picks = readShelf(storage,earned);
  assert.equal(picks.favorites.length,24);
  assert.equal(shelfPage(earned,picks,'favorites',0).entries[0].number,24);
  assert.deepEqual(shelfPage(earned,picks,'favorites',1).entries.map(e=>e.number),[4,3,2,1]);
  assert.ok(togglePick(storage,earned,STICKERS[0],'favorite'));
  assert.equal(readShelf(storage,earned).favorites.length,23);
  assert.equal(storage.getItem(GAME_KEY),'saved progress');
  assert.equal(storage.getItem(FAMILY_KEY),'original album');
  assert.deepEqual(shelfPage(earned,picks,'all',null), stickerPage(earned,null));
});

test('theme browsing preserves sparse IDs, clips pages, and never exposes locked artwork', () => {
  const sparse = [STICKERS[7], STICKERS[52], STICKERS[99], STICKERS[999]];
  assert.deepEqual(shelfPage(sparse,{},'1',2).entries.map(e=>e.number),[53,100]);
  assert.equal(shelfPage(sparse,{},'19',0).entries[0].number,1000);
  assert.equal(shelfPage(sparse,{},'8',0).entries.length,0);
  assert.equal(shelfPage(STICKERS,{},'17',5).entries.length,10);
  assert.equal(shelfPage([], {favorites:earned},'favorites',0).entries.length,0);
});

test('switching or clearing a companion is independent of favorites and corrupt records fail closed', () => {
  const storage = sample();
  storage.setItem(SHELF_KEY, JSON.stringify({favorites:['dog','dog','fake',STICKERS[903]],buddy:STICKERS[903]}));
  assert.deepEqual(readShelf(storage,earned),{favorites:['dog'],buddy:null});
  assert.equal(togglePick(storage,earned,'fake','buddy'),false);
  assert.equal(togglePick(storage,earned,STICKERS[205],'buddy'),false);
  for (const id of ['dog','cat','cat'])assert.ok(togglePick(storage,earned,id,'buddy'));
  assert.deepEqual(readShelf(storage,earned),{favorites:['dog'],buddy:null});
  storage.setItem(SHELF_KEY,'broken');
  assert.deepEqual(readShelf(storage,earned),{favorites:[],buddy:null});
  assert.equal(togglePick({},earned,'dog','buddy'),false);
});
