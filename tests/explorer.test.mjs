import test from 'node:test';
import assert from 'node:assert/strict';
import { discoveryDeck, trailCards } from '../dist/explorer.js';
import { CATALOG } from '../dist/activity-catalog.js';
import { playedDrafts, latestPlayedDraft } from '../dist/home-adventure.js';
import { journeyQuestions, newJourney, cleanJourney } from '../dist/journey.js';
import { CLIPS } from '../dist/content.js';

test('each surprise has a real route and a recorded preview, with no repeats in a deck', () => {
  const deal = discoveryDeck(() => 0.5);
  for (const [category,size] of Object.entries({mix:12, math:8, words:10, stories:11})) {
    const draws=Array.from({length:size},()=>deal(category));
    assert.equal(new Set(draws).size,size);
    for (const card of draws) {
      assert.equal(card,CATALOG[card.id]);
      assert.ok(CLIPS[card.intro],card.id);
    }
    assert.notEqual(deal(category),draws.at(-1));
  }
  assert.equal(deal('__proto__'),null);
});

test('backpack keeps all unfinished games in Continue order', () => {
  const options={drafts:{}, journeyDrafts:{}, numberDrafts:{}, scienceDrafts:{}, playDrafts:{
    bob:{at:2,index:1}, flight:{at:3,started:true}, neta:{at:4,done:true,index:5}, detective:{at:5,index:0}
  }};
  const list=playedDrafts(options);
  assert.deepEqual(list.map(d=>d.path),['flight','bob']);
  assert.deepEqual(list[0],latestPlayedDraft(options));
  const html=trailCards(list.map(d=>({activity:CATALOG[d.path],step:0,length:6,reason:'1/6'})));
  assert.equal(html.match(/class="now"/g).length,2);
  assert.doesNotMatch(html,/undefined/);
});

test('the optional reading round starts with the words heard and restores the same choices', () => {
  for (let i=0;i<20;i++) {
    const listening=newJourney('english','single');
    const focus=journeyQuestions(listening).slice(0,2).map(q=>q.target.id);
    const reading=newJourney('english','picture-words',{}, {focus});
    assert.deepEqual(reading.pictureTargets.slice(0,2),focus);
    assert.equal(new Set(reading.pictureTargets).size,6);
    assert.deepEqual(cleanJourney(reading).pictureChoices,reading.pictureChoices);
  }
  const focus=['dog','dog'];
  assert.ok(cleanJourney(newJourney('english','picture-words',{}, {focus})));
  const rng=()=>0.26;
  for (const level of ['word-pictures','picture-words']) {
    const challenge=level==='picture-words';
    const targets=opts=>newJourney('english',level,{}, {challenge,rng,...opts}).pictureTargets;
    assert.deepEqual(targets({focus}),targets({}));
  }
});
