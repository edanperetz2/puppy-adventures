import test from 'node:test';
import assert from 'node:assert/strict';
import { studioPalette, studioBoard, STUDIO_KEY } from '../dist/sticker-studio.js';
import { STICKERS } from '../dist/stickers.js';
import { SHELF_KEY } from '../dist/sticker-shelf.js';
import { GAME_KEY } from '../dist/profiles.js';

test('a studio borrows earned art, shows the buddy first and never changes the album', () => {
  const earned=Object.freeze(STICKERS.slice(0,173));
  const palette=studioPalette(earned,{buddy:'dog',favorites:['star','dog',STICKERS[173]]});
  assert.deepEqual(palette.slice(0,3),['dog','star',earned.at(-1)]);
  assert.deepEqual(new Set(palette),new Set(earned));
  assert.equal(studioBoard(null,palette).cast[0].id,'dog');
  assert.deepEqual(studioPalette([],{}),['luli']);
  assert.equal(earned.length,173);
  assert.ok(![SHELF_KEY,GAME_KEY].includes(STUDIO_KEY));
});

test('scenes restore safely with bounded sizes and positions even after switching albums', () => {
  const palette=['dog','cat'];
  const cast=[{id:'dog',x:-112,y:890,size:200,tilt:'bad'}, {id:'cat',x:50,y:55,size:0,tilt:2},
    {id:'cat',x:null,y:6},{id:'star',x:20,y:34},null,{id:'dog',x:Infinity,y:40}];
  const board=studioBoard({scene:'sea',cast},palette);
  assert.deepEqual(board,{scene:'sea',cast:[{id:'dog',x:12.5,y:80,size:1,tilt:0},cast[1]]});
  assert.deepEqual(studioBoard(board,['cat']),{scene:'sea',cast:[cast[1]]});
  assert.deepEqual(studioBoard({scene:'__proto__',cast:[]},palette),{scene:'sky',cast:[]});
  assert.equal(studioBoard({scene:{},cast:Array(15).fill(cast[0])},palette).cast.length,6);
});
