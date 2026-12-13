import test from 'node:test';
import assert from 'node:assert/strict';
import { CLIPS } from '../dist/content.js';
import { STICKERS } from '../dist/stickers.js';
import { hasArt } from '../dist/art.js';
import { PARK_TYPES, unlockedPark } from '../dist/learning.js';
import { parkVisit, discoveries, reveal, postmarks } from '../dist/park-world.js';

test('postcards respect actual album order even if an import has gaps or duplicate stickers', () => {
  const owned=Object.freeze([STICKERS[20],STICKERS[20],'invalid',STICKERS[7],STICKERS[4]]);
  const visit=parkVisit(owned,{});
  assert.deepEqual(visit.cards,[{n:1,id:STICKERS[20]},{n:3,id:STICKERS[4]}]);
  assert.deepEqual(visit.available,unlockedPark(3));
  assert.equal(visit.next,12);
});

test('milestones start at one, include the next step for 173 and stop at the album limit', () => {
  assert.deepEqual(parkVisit([],{}).cards,[]);
  const sample=parkVisit(STICKERS.slice(0,173),{});
  assert.equal(sample.previous,150);
  assert.equal(sample.next,175);
  for (const n of postmarks) {
    const before=parkVisit(STICKERS.slice(0,n-1),{});
    assert.equal(before.next,n);
    assert.equal(parkVisit(STICKERS.slice(0,n),{}).cards.at(-1).id,STICKERS[n-1]);
  }
  assert.equal(parkVisit(STICKERS,{}).next,undefined);
  assert.equal(parkVisit(STICKERS,{}).previous,STICKERS.length);
});

test('favourite decorations come first without unlocking locked or cleared spaces', () => {
  const layout=Object.freeze({1:{type:'rocket'},2:{type:''},4:{type:'bench'},6:{type:'bench'}});
  assert.deepEqual(parkVisit([],layout).order.slice(0,3),['bench','tree','flower']);
  assert.deepEqual(parkVisit(STICKERS,layout).order.slice(0,3),['rocket','bench','tree']);
  assert.equal(parkVisit(STICKERS,layout).order.length,12);
});

test('each decoration can reveal three distinct illustrated words in any order', () => {
  assert.deepEqual(Object.keys(discoveries),PARK_TYPES);
  let found={};
  for (const type of PARK_TYPES) {
    assert.equal(new Set(discoveries[type]).size,3);
    for (const id of discoveries[type]) assert.ok(hasArt(id) && CLIPS['he-'+id]?.text);
    found=reveal(Object.freeze(found),type,2);
    assert.equal(reveal(found,type,2),found);
    found=reveal(reveal(found,type),type);
    assert.deepEqual(found[type],[2,0,1]);
    assert.equal(reveal(found,type),found);
  }
  assert.equal(reveal(found,'constructor',1),found);
  assert.equal(Object.keys(found).length,12);
});
