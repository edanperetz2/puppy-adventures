import test from 'node:test';
import assert from 'node:assert/strict';
import { latestPlayedDraft } from '../dist/home-adventure.js';
import { playedActivity, playedClassic, playedJourney, playedNumbers } from '../dist/draft-progress.js';
import { checkpointScoredRound } from '../dist/round-lifecycle.js';
import { verbPlay } from '../dist/verb-play.js';
import { playObservation, verbEvidence } from '../dist/play-learning.js';
import { applyObservations, DAY, englishPairsReady, learningStage, learningSummary } from '../dist/learning.js';
import { itemLabel, parentLearning } from '../dist/learning-parent.js';
import { cleanJourney, newJourney, seeded } from '../dist/journey.js';
import { mountInkPad } from '../dist/ink-pad.js';

const saves = () => ({drafts:{}, journeyDrafts:{}, numberDrafts:{}, scienceDrafts:{}});
test('Continue ignores opened prompts and automatic examples, including old drafts', () => {
  const entries = saves();
  const example = {index:0, at:15, questions:[{showModel:true}], helped:[0], mission:'letters'};
  entries.drafts.letters = example;
  const journey = newJourney('sounds','sounds');
  entries.journeyDrafts.sounds = journey;
  entries.playDrafts = {verbs:{index:0, helped:[], at:17, data:verbPlay.create(seeded(1))}};
  entries.numberDrafts.count = {index:0, at:22, attempted:[], hint:false};
  assert.equal(latestPlayedDraft(entries), undefined);
  assert.equal(playedClassic({...example, started:true}), true);
  assert.equal(playedNumbers({...entries.numberDrafts.count, hint:true}), true);
  assert.equal(playedActivity({...entries.playDrafts.verbs, helped:[0]}), true);
  assert.equal(playedActivity({at:20, data:{steps:[{built:[2]}]}}), true);
  assert.equal(playedActivity({at:20, started:true, done:true}), false);
  journey.started = true;
  assert.ok(playedJourney(cleanJourney(journey)));
});

test('opening a paused lesson and saving on exit preserve the time of the last move', () => {
  const entries = saves();
  const round = {at:12, index:2};
  entries.numberDrafts.add = {at:15, index:1};
  checkpointScoredRound(round, entries.numberDrafts, 'count', undefined, false);
  assert.equal(latestPlayedDraft(entries).value.at, 15);
  checkpointScoredRound(round, entries.numberDrafts, 'count');
  assert.equal(latestPlayedDraft(entries).value, round);
});

test('unfinished writing can win Continue without revealing the covered letter', () => {
  const entries = saves();
  entries.numberDrafts.count = {index:2,at:12};
  entries.writingDrafts = {
    'hebrew:main:2:trace':{stroke:0,fraction:.35,at:16},
    'english:alternate:4:memory':{hidden:true,lines:[],at:17},
    'hebrew:main:1:copy':{lines:[],at:18},
    'english:alternate:0:memory':{hidden:false,lines:[],at:19},
    'english:alternate:97:copy':{lines:[[[1,1]]],at:20},
    'hebrew:main:1:paper':{at:21},
    'english:alternate:9:copy':{done:true,lines:[[[20,20]]],at:22},
  };
  assert.deepEqual(latestPlayedDraft(entries), {kind:'writing', value:{language:'english',form:'alternate',index:4,mode:'memory',at:17}});
  entries.writingDrafts['english:alternate:4:memory'].done = true;
  assert.equal(latestPlayedDraft(entries).value.mode, 'trace');
  entries.writingDrafts['hebrew:main:2:trace'].fraction = 0;
  assert.equal(latestPlayedDraft(entries).kind, 'numbers');
});

test('undo removes only the last freehand stroke and saves the change', () => {
  const layer = {}, edits = [];
  const svg = {viewBox:{baseVal:{width:320,height:320}},querySelector:()=>layer, addEventListener(){}};
  const saved = [[[1,1],[50,3]],[[31,44],[31,90]]];
  const pad = mountInkPad(svg,{saved,onChange:lines=>edits.push(structuredClone(lines))});
  pad.undo();
  assert.deepEqual(edits, [[saved[0]]]);
  assert.ok(pad.hasInk());
  pad.undo(); pad.undo();
  assert.equal(pad.hasMarks(), false);
  assert.equal(layer.innerHTML, '');
  assert.deepEqual(edits, [[saved[0]],[]]);
  pad.destroy();
});

test('movement examples, hints, retries and independent answers are mutually exclusive', () => {
  const round = {id:'abc',index:0,solved:false,helped:[],data:verbPlay.create(seeded(3))};
  const events = [];
  for (let i=0; i<6; i++) {
    round.index=i; round.solved=false;
    const turn=round.data.turns[i];
    const ctx={data:round.data,index:i,solved:false,nikud:true,say(){},render(){},save(){},
      help(){ if (!round.helped.includes(i)) round.helped.push(i); },solve(){round.solved=true;}};
    if (turn.phase === 'model') verbPlay.act(ctx,'verb-ready');
    if (i===1) verbPlay.act(ctx,'verb-answer',turn.choices.find(id=>id!==turn.verb));
    if (i===2) {
      verbPlay.act(ctx,'verb-model');
      verbPlay.act(ctx,'verb-ready');
      verbPlay.act(ctx,'verb-answer',turn.choices.find(id=>id!==turn.verb));
    }
    verbPlay.act(ctx,'verb-answer',turn.verb);
    const observation=playObservation('verbs',round);
    events.push([observation.kind,observation.mode]);
  }
  assert.deepEqual(events, [['practice','example'],['helped','retry'],['helped','hint'],['practice','example'],['independent',''],['independent','']]);
  assert.deepEqual(round.helped,[0,1,2,3]);
  assert.ok(verbPlay.valid(round.data));
  assert.deepEqual(verbEvidence(round), {example:2,retry:1,hint:1,independent:2});
  assert.deepEqual(verbEvidence({...round,solved:false}), {example:2,retry:1,hint:1,independent:1});
  delete round.data.turns[0].support;
  assert.ok(verbPlay.valid(round.data));
  assert.equal(verbEvidence(round),null);
  assert.equal(playObservation('verbs',{...round,index:0}).kind,'helped');
});

const now = Date.UTC(2026,1,6,12);
const observed = (item,kind='independent',at=now,mode='') => ({item,kind,domain:'english',at,mode});
test('a first look and an automatic model do not generate remedial recommendations',()=>{
  const items = applyObservations({}, [
    observed('english:single:duck','seen'),observed('movement:jump','practice',now,'example'),
    observed('movement:eat','helped',now,'retry'),observed('movement:sleep'),
  ]);
  assert.equal(learningStage(items['movement:jump']),'modeled');
  const summary = learningSummary(items,null,now+3*DAY);
  assert.equal(summary.first,1);
  assert.equal(summary.modeled,1);
  assert.equal(summary.supported,1);
  assert.equal(summary.independent,1);
  assert.equal(summary.seen,4);
  assert.deepEqual(summary.review.sort(),['movement:eat','movement:sleep']);
  const html=parentLearning({items,getCode:()=>null});
  const suggestions=html.split('מה כדאי לפגוש שוב?')[1].split('</ul>')[0];
  assert.match(suggestions,/eat/);
  assert.doesNotMatch(suggestions,/jump|duck/i);
  assert.match(itemLabel('math:count:17:0'),/17/);
});

test('a two-word suggestion needs both an object and a color recalled on separate days',()=>{
  const learned = id => [observed('english:single:'+id),observed('english:single:'+id,'independent',now+DAY)];
  const unrelated = ['dog','cat','bird','mouse','fish','duck','rabbit','blue'].flatMap(learned);
  assert.equal(englishPairsReady(applyObservations({},unrelated)),false);
  const rushed = [observed('english:single:ball'),observed('english:single:ball','independent',now+13*3600000)];
  assert.equal(englishPairsReady(applyObservations({},unrelated.concat(rushed))),false);
  const items = applyObservations({},[...learned('ball'),...learned('blue')]);
  assert.equal(englishPairsReady(items),true);
  assert.equal(englishPairsReady(items,'car'),false);
  assert.equal(englishPairsReady(applyObservations(items,learned('car')),'car'),true);
});
