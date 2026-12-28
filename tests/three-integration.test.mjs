import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { roster, guide, castRound } from '../dist/lesson-cast.js';
import { banks } from '../dist/lesson.js';
import { lessons } from '../dist/lesson-routes.js';
import { newTurn } from '../dist/lesson-engine.js';
import { lessonSpeech } from '../dist/lesson-voice.js';
import { releaseClips } from '../scripts/prepare-offline.mjs';

const settings={mathMax:100,englishMax:100,nikud:true};
test('35 distinct existing cast entries can interact in all 11 activities',()=>{
  assert.equal(roster.length,35);
  assert.equal(new Set(roster.map(l=>l.id)).size,35);
  assert.notEqual(roster.find(l=>l.id==='mixer').image(),roster.find(l=>l.id==='dizzy').image());
  assert.deepEqual(Object.keys(banks).sort(),Object.keys(lessons).sort());
  let cases=0;
  for (const lead of roster) for (const bank of Object.values(banks)) {
    const q=bank.make(0,settings,0);
    const t=newTurn(q);
    const waiting=guide(lead,t);
    assert.match(waiting,/data-mood="wait"/);
    assert.doesNotMatch(waiting,/undefined|NaN/);
    assert.equal(guide(lead,{...t,q:{...q,goal:[]}}),waiting);
    t.answer=q.goal.slice();
    assert.equal(guide(lead,{...t,q:{...q,goal:[]}}),guide(lead,t));
    t.phase='retry';assert.match(guide(lead,t),/data-mood="retry"/);
    t.phase='solved';assert.match(guide(lead,t),/data-mood="win"/);
    cases++;
  }
  assert.equal(cases,385);
  let previous=[];
  for(let i=0;i<120;i++){
    const next=castRound();
    assert.equal(new Set(next).size,6);
    assert.equal(next.some(l=>previous.includes(l)),false);
    previous=next;
  }
});
test('all supplementary speech matches the lesson copy, local files and startup cache',()=>{
  const read=path=>readFileSync(new URL('../'+path,import.meta.url));
  const manifest=JSON.parse(read('scripts/lesson-recordings.json'));
  const cache=JSON.parse(read('dist/offline-core.json'));
  assert.deepEqual(Object.keys(manifest).sort(),Object.keys(lessonSpeech).sort());
  const hashes=new Set();
  for(const [key,spec] of Object.entries(lessonSpeech)){
    const info=manifest[key], mp3=read('dist/'+spec.source);
    assert.equal(info.text,spec.text,key);
    assert.equal(info.lang,spec.lang,key);
    assert.ok(mp3.length>1500 && (mp3[0]===255||mp3.slice(0,3).toString()==='ID3'));
    assert.equal(createHash('sha256').update(mp3).digest('hex'),info.sha256);
    assert.ok(cache.includes(spec.source));
    assert.ok(!hashes.has(info.sha256),'repeated speech for '+key);
    hashes.add(info.sha256);
  }
  for (const bank of Object.values(banks)) for(let i=0;i<100;i++){
    const q=bank.make(i%(bank.max+1),settings,i%6);
    for(const k of q.voice||[])assert.ok(releaseClips[k]||lessonSpeech[k],k);
  }
});
