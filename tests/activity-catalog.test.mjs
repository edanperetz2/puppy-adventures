import test from 'node:test';
import assert from 'node:assert/strict';
import { CATALOG, GROUPS, inGroup, readingActivity, findActivities, linkedActivity } from '../dist/activity-catalog.js';
import { TRIAL_AREAS } from '../dist/trial-path.js';
import { CLIPS, READING_LEVELS } from '../dist/content.js';
import { STORIES } from '../dist/journey-content.js';
import { NUMBER_PATHS } from '../dist/number-workshop.js';
import { recommendAdventure } from '../dist/home-adventure.js';
import { hasArt } from '../dist/art.js';
import { LITTLE_STORIES } from '../dist/activities.js';
import { hebrewText } from '../dist/hebrew-display.js';

const entries = findActivities();
const ids = list => list.map(item => item.id);
const search = query => ids(findActivities({ query }));

test('The guide indexes every activity once with two languages, a real illustration and reviewed audio where available', () => {
  assert.equal(new Set(ids(entries)).size, entries.length);
  assert.equal(new Set(ids(GROUPS)).size, GROUPS.length);
  assert.deepEqual(GROUPS.flatMap(g => inGroup(g.id)), entries);
  for (const item of entries) {
    assert.equal(item, CATALOG[item.id]);
    for (const language of ['he', 'en']) {
      assert.equal(item[language].length, 2);
      assert.ok(item[language].every(text => text.trim().length > 0 && !/[<>"]/.test(text)), item.id);
    }
    if (!['pikachu', 'stitch'].includes(item.id)) {
      assert.ok(CLIPS[item.intro], item.id);
      assert.ok(hasArt(item.icon), item.id);
    }
    assert.equal(typeof item.sticker, 'boolean');
  }
});

test('Home and both shelves use the same entry and parameters as a game link', () => {
  assert.equal(recommendAdventure().activity, CATALOG['english-listening']);
  for (const level of Object.keys(READING_LEVELS)) {
    const item = readingActivity(level);
    assert.equal(CATALOG[item.id], item);
    assert.deepEqual(item.route, { action: 'reading-level', level });
  }
  for (const path of Object.keys(NUMBER_PATHS)) {
    assert.deepEqual(CATALOG['numbers-' + path].route, { action: 'number-start', path });
  }
  for (const { id } of STORIES) {
    assert.deepEqual(CATALOG['story-' + id].route, { action: 'journey-start', mode: 'stories', level: id });
  }
  assert.equal(CATALOG['english-word-pictures-challenge'].route.challenge, true);
  assert.equal(CATALOG['english-word-pictures'].route.challenge, undefined);
});

test('Free play includes trials, drawing, companions and collections, while scored rounds earn stickers', () => {
  const free = findActivities({reward:'free'});
  const sticker = findActivities({reward:'sticker'});
  assert.equal(free.length + sticker.length, entries.length);
  const freeActions = new Set(['trial','fruit-cutting','number-write','number-dictation','letter-form','pikachu','stitch','album','park','studio']);
  assert.deepEqual(free, entries.filter(item => freeActions.has(item.route.action)));
  for (const area of TRIAL_AREAS) for (const game of area.games) {
    const item = CATALOG['trial-' + game.id];
    assert.ok(free.includes(item));
    assert.deepEqual(item.route, {action:'trial', area:area.id, game:game.id});
  }
  assert.deepEqual(findActivities({query:'treasure', reward:'sticker'}), [CATALOG['story-treasure-map']]);
  assert.deepEqual(findActivities({query:'treasure', reward:'free'}), [CATALOG.album]);
  assert.ok(sticker.includes(CATALOG.postcard));
  assert.ok(sticker.includes(CATALOG.daily));
});

test('Bilingual search accepts pointed Hebrew, ordinary spelling, mixed languages and punctuation', () => {
  assert.equal(hebrewText(LITTLE_STORIES.he[0], false), 'סיפורים קטנים');
  for (const query of [LITTLE_STORIES.he[0], 'סיפורים קטנים', 'סִפּוּרִים קטנים']) assert.deepEqual(search(query), ['little-stories']);
  assert.deepEqual(search('   TReAsurE  טופי '), ['story-treasure-map']);
  assert.deepEqual(search('ספירה'), ['numbers-count']);
  assert.deepEqual(search('COUNTING'), ['numbers-count']);
  assert.deepEqual(search('חיבור'), ['numbers-add']);
  assert.deepEqual(search('סירות').length, 3);
  assert.deepEqual(search('פיקאצו'), ['pikachu']);
  assert.deepEqual(search('מדע').length, 5);
  assert.deepEqual(search('<b>nothing</b>'), []);
  assert.deepEqual(findActivities({query:'   '}), entries);
});

test('Only exact public game IDs resolve. Invitations, hidden modules and private actions cannot launch', () => {
  for (const item of entries) assert.equal(linkedActivity('#play/' + item.id), item);
  for (const hash of ['#play/__proto__','#play/constructor','#play/unknown','#play/parents','#play/reset',
    '#play/clock','#play/science','#play/boatyard','#play/theater','#play/delivery-bonus',
    '#play/album&album=example','#album=example','#profile=example','#play/park?child=example','#play/%61lbum']) {
    assert.equal(linkedActivity(hash), null);
  }
});
