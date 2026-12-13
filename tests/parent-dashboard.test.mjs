import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanItems, DAY } from '../dist/learning.js';
import { snapshot, subjectPick } from '../dist/parent-dashboard.js';
import { CATALOG } from '../dist/activity-catalog.js';

const now=Date.now();
const items=cleanItems({
  'read:cat':{domain:'hebrew',seen:5,helped:2,independent:1,last:now-20},
  'read:apple':{domain:'hebrew',seen:1,last:now-30},
  'english:single:ball':{domain:'english',seen:4,independent:3,firstSuccess:now-DAY,success:now,last:now,days:['2026-12-01','2026-12-02']},
  'letter:hebrew:alef:trace':{domain:'letters',seen:2,practice:2,last:now-50},
  'math:count:7':{domain:'math',seen:1,helped:1,last:now-10},
  'clock:3:00':{domain:'clock',seen:1,independent:1},
  'theater:party:serve':{domain:'math',seen:2,helped:1},
});

test('one highest stage per item, excluding paused activities and without treating practice as a result',()=>{
  const all=snapshot(items);
  assert.equal(all.seen,5);
  assert.deepEqual(all.totals,[1,1,1,2]);
  assert.deepEqual(all.recent.map(e=>e.stage),['remembered','supported','independent','seen']);
  assert.equal(all.recent[0].id,'english:single:ball');
  assert.equal(snapshot(items,'letters').recent[0].stage,'practice');
  assert.deepEqual(snapshot(items,'hebrew').totals,[0,1,0,1]);
  assert.deepEqual(snapshot({},'english'),{seen:0,totals:[0,0,0,0],recent:[]});
});

test('a change of date alone never counts as a second-day success',()=>{
  const value=items['english:single:ball'];
  assert.deepEqual(snapshot({a:{...value,firstSuccess:now-19*3600000}}).totals,[0,1,0,0]);
  assert.deepEqual(snapshot({a:{...value,firstSuccess:now-20*3600000}}).totals,[1,0,0,0]);
});

test('the parent suggestion keeps the exact child route and focus for each subject',()=>{
  const picks=['english-listening','numbers-count'].map(id=>({activity:CATALOG[id],focus:['duck']}));
  assert.equal(subjectPick(picks,'all'),picks[0]);
  assert.equal(subjectPick(picks,'english'),picks[0]);
  assert.equal(subjectPick(picks,'math'),picks[1]);
  assert.equal(subjectPick(picks,'hebrew'),undefined);
  for (const language of ['hebrew','english']) {
    const letters=CATALOG[language+'-letters'];
    assert.equal(subjectPick(picks,'letters',letters).activity.route.language,language);
  }
});
