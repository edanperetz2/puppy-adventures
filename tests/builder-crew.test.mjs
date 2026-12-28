import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { crew, crewView, openCrew } from '../dist/builder-crew.js';
import { machine } from '../dist/crew-art.js';
import { builderPlay } from '../dist/builder-play.js';
import { hebrewText } from '../dist/hebrew-display.js';
import { CLIPS } from '../dist/content.js';

const offline=new Set(JSON.parse(readFileSync(new URL('../dist/offline-core.json',import.meta.url))));
const ids=['scoop','muck','lofty','roley','dizzy','scrambler'];

test('each question keeps its own helper through the celebration, with no change to the draft',()=>{
  const data=builderPlay.create(()=>.5);
  const before=structuredClone(data);
  for (const [index,id] of ids.entries()) {
    for (const solved of [false,true]) {
      const view=builderPlay.view({index,data,solved,nikud:true});
      assert.deepEqual([...view.matchAll(/data-machine="([^"]+)"/g)].map(m=>m[1]),[id]);
      assert.match(view,/data-action="builder-crew"[^>]+aria-haspopup="dialog"/);
    }
  }
  assert.deepEqual(data,before);
  const end=builderPlay.keepsake({index:5,data:{...data,badge:'heart'},solved:true,nikud:false});
  assert.match(end,/data-machine="scrambler"/);
  assert.doesNotMatch(end,/[\u05b0-\u05bd]/);
});

test('the crew offers all six vehicles, reading preferences and local recordings without answer buttons',()=>{
  const view=crewView();
  assert.deepEqual([...view.matchAll(/data-crew-pick="([^"]+)"/g)].map(m=>m[1]),ids);
  assert.doesNotMatch(view,/data-play=|data-action=|data-next-play/);
  assert.match(view,/data-crew-replay/);
  const plain=hebrewText(view,false);
  assert.ok(plain.includes('הצוות של בוב'));
  assert.ok(plain.includes('חזרה לבנייה'));
  assert.deepEqual(crew.map(c=>c.color),['yellow','red','blue','green','orange','blue']);
  for (const {id,name,color,action} of crew) {
    assert.ok(view.includes(name));
    assert.ok(CLIPS['en-'+color],id);
    assert.ok(offline.has('./assets/audio/en-'+color+'.mp3'),id);
    assert.doesNotMatch(hebrewText(action,false),/[\u05b0-\u05bd]/);
  }
  for(const file of ['crew.css','builder-crew.js','crew-art.js']) assert.ok(offline.has('./'+file));
  // Only a known vehicle may create a dialog or ask the narrator to speak.
  assert.doesNotThrow(()=>openCrew({dataset:{machine:'<svg>'}},true,null));
});

test('the work site, roster and replay can show the same SVGs without sharing paint IDs',()=>{
  const data=builderPlay.create();
  for (const [index,id] of ids.entries()) {
    const html=builderPlay.view({index,data,solved:false,nikud:true})+crewView()+machine(id,'play');
    const definitions=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    const unique=new Set(definitions);
    assert.equal(unique.size,definitions.length,id);
    for (const [,reference] of html.matchAll(/url\(#([^)]+)\)/g)) assert.ok(unique.has(reference),reference);
  }
});
