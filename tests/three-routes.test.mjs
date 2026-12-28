import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG } from '../dist/activity-catalog.js';
import { redirects, destination, subjects, lessons, address } from '../dist/lesson-routes.js';
import { sanitizeSettings } from '../dist/engine.js';

test('all 90 legacy links resolve to the four-card experience',()=>{
  assert.deepEqual(Object.keys(redirects).sort(),Object.keys(CATALOG).sort());
  const totals={};
  for (const [source,key] of Object.entries(redirects)){
    assert.equal(destination('#play/'+source),key);
    assert.equal(destination(address(key)),key);
    const group=lessons[key]?'lesson':subjects[key]?'subject':key;
    totals[group]=(totals[group]||0)+1;
  }
  assert.deepEqual(totals,{lesson:39,subject:25,home:23,album:3});
  for (const hash of ['#guide','#play/toString','#learn/constructor','#play/old','#album=private','#play/spell?key=other']){
    assert.equal(destination(hash),'home');
  }
  assert.deepEqual(Object.values(subjects).flatMap(s=>s.items).sort(),Object.keys(lessons).sort());
});
test('the two gradual paths are opt-in and preserve existing limits',()=>{
  for(const mathMax of [5,10,20,100]) for(const englishMax of [10,20,100]){
    const saved=sanitizeSettings({mathMax,englishMax});
    assert.equal(saved.mathMax,mathMax);
    assert.equal(saved.englishMax,englishMax);
  }
  assert.equal(sanitizeSettings({mathMax:999}).mathMax,10);
  assert.equal(sanitizeSettings({englishMax:0}).englishMax,10);
});
