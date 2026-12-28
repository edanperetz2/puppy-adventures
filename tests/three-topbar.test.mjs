import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { homeScreen, topbar, updateAlbumCounts } from '../dist/lesson-menu.js';
import { lessons, subjects, address } from '../dist/lesson-routes.js';
import { STICKERS } from '../dist/stickers.js';

test('every screen keeps the earned count on its album shortcut and Home retains the album card', () => {
  assert.equal(address('album'), '#play/album');
  for (const count of [0, 206, STICKERS.length]) {
    const badge = `<b data-album-count dir="ltr">${count}</b>`;
    const home = homeScreen(count);
    assert.equal(home.match(/class="discover-card /g).length, 4);
    assert.ok(home.includes('data-go="album" class="discover-card album"'));
    assert.ok(home.includes(badge));
    for (const view of ['home', ...Object.keys(subjects), ...Object.keys(lessons), 'album']) {
      const bar = topbar(view, true, count ? STICKERS[0] : null, count);
      assert.equal(bar.match(/data-go="album"/g).length, 1);
      assert.ok(bar.includes('המדבקות שלי'));
      assert.ok(bar.includes(badge));
      assert.equal(bar.includes('aria-current="page"'), view === 'album');
      assert.equal(bar.includes('data-buddy'), count > 0);
      assert.ok(bar.includes('data-action="sound"') && bar.includes('data-action="parents"'));
      assert.doesNotMatch(bar, /theme-button|data-action="appearance"/);
    }
  }
});

test('a synced reward updates either or both badges without replacing the lesson', () => {
  for (const n of [1, 2]) {
    const badges = Array.from({length:n}, () => ({textContent:'206'}));
    const root = {querySelectorAll(selector) {
      assert.equal(selector, '[data-album-count]');
      return badges;
    }};
    updateAlbumCounts(root, 207);
    assert.ok(badges.every(badge => badge.textContent === '207'));
  }
});

test('Orbit loads before scripts with a matching installed app color and no old-design module', () => {
  const read = file => readFileSync(new URL('../dist/' + file, import.meta.url), 'utf8');
  const html = read('index.html');
  assert.match(html, /<html [^>]*data-theme="orbit"/);
  const color = html.match(/name="theme-color" content="([^"]+)"/)[1];
  const manifest = JSON.parse(read('manifest.webmanifest'));
  assert.equal(color, manifest.theme_color);
  assert.equal(color, manifest.background_color);
  assert.doesNotMatch(read('app.js'), /switchTheme|appearance\.js/);
  for (const file of ['offline-core.json','offline.json']) {
    assert.equal(JSON.parse(read(file)).includes('./appearance.js'), false);
  }
});
