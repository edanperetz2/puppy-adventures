import test from 'node:test';
import assert from 'node:assert/strict';
import { buddyButton, buddyResponse } from '../dist/travel-buddy.js';
import { GameAnnouncements } from '../dist/announcements.js';

test('the traveling companion uses the original sticker and can be switched off', () => {
  assert.equal(buddyButton(null), '');
  assert.equal(buddyButton('unknown'), '');
  const button = buddyButton('sticker-0106');
  assert.match(button, /data-sticker="sticker-0106"/);
  assert.match(button, /aria-haspopup="dialog"/);
  assert.match(button, /data-action="sticker-play"/);
});

test('visual encouragement works with narration muted or still waiting for a first tap', () => {
  const reactions = [], playlists = [];
  const speaker = new GameAnnouncements({say(list){playlists.push(list);return false;}},
    key => reactions.push(buddyResponse(key)));
  for (const cue of [['he-tree'], 'try-again', ['correct-1','he-tree'], 'correct-3', 'complete', 'complete-all']) speaker.say(cue);
  assert.deepEqual(reactions, [null,'encourage','cheer','cheer','win','win']);
  assert.deepEqual(playlists[2], ['welcome','correct-1','he-tree']);
});
