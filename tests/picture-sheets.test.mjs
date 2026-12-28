import test from 'node:test';
import assert from 'node:assert/strict';
import { VOCABULARY_ART } from '../dist/vocabulary-art.js';
import { EXPANDED_ART } from '../dist/expanded-art.js';
import { pictureSheet } from '../scripts/picture-sheets.mjs';

test('production picture references contain the same shapes and preserve editable illustrations', () => {
  for (const bank of [VOCABULARY_ART, EXPANDED_ART]) {
    const {url, contents, drawings}=pictureSheet(bank);
    assert.match(url,/^\.\/game-[A-F0-9]+\.svg$/);
    for (const [id,original] of Object.entries(bank)) {
      if (drawings[id]===original) continue;
      assert.equal(drawings[id],`<use href="${url}#pic-${id}"/>`);
      assert.ok(contents.includes(`<g id="pic-${id}">${original}</g>`));
    }
    assert.ok(JSON.stringify(drawings).length < JSON.stringify(bank).length * .45);
  }
  const door='<path fill="#BF6952"/>';
  const moving='<g class="moving"/>';
  const {drawings,url}=pictureSheet({door, moving, simple:'<path/>'});
  assert.equal(drawings.door,door);
  assert.equal(drawings.moving,moving);
  assert.notEqual(url,pictureSheet({door, moving, simple:'<circle/>'}).url);
});
