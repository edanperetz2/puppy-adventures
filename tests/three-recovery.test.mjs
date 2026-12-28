import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STICKERS } from '../dist/content.js';
import { freshProgress } from '../dist/engine.js';
import { GAME_KEY, FAMILY_KEY } from '../dist/profiles.js';
import { exportAlbum, readBackup, restoreAlbum } from '../dist/album-backup.js';
import { readShelf, togglePick } from '../dist/sticker-shelf.js';
import { retainLocalAlbum } from '../dist/progress-preservation.js';
import { awardLocalRound } from '../dist/round-lifecycle.js';
import { SharedAlbum } from '../dist/sync.js';

function storage() {
  const values = new Map();
  return {get length(){return values.size;}, key:i=>[...values.keys()][i],
    getItem:k=>values.get(k) ?? null, setItem:(k,v)=>values.set(k,v), removeItem:k=>values.delete(k)};
}
function sample(n) {
  const p = freshProgress();
  p.sessions = p.missions.hebrew = n;
  p.stars = p.skills.hebrew.correct = n*6;
  p.stickers = STICKERS.slice(0,n);
  if (n === 206) {
    // 205 rounds plus one historical nonsequential reward.
    p.sessions = p.missions.hebrew = 205; p.stars = p.skills.hebrew.correct = 1230;
    p.stickers[n-1] = STICKERS[742];
  }
  return p;
}

for (const n of [0,173,206,229,999,1000]) {
  test('3.0 preserves each of '+n+' sample stickers and newer awards through export, recovery and duplicate completion',async()=>{
    const s=storage(), p=sample(n), id=crypto.randomUUID();
    const file=await exportAlbum(p,[]);
    const backup=await readBackup(file);
    assert.deepEqual(backup.progress,p);
    assert.equal(file.includes('learning-state'),false);
    await assert.rejects(readBackup(file.slice(0,-2)));
    const restored=restoreAlbum(s,null,freshProgress(),[],backup);
    assert.deepEqual(restored.progress,p);
    if(n) {
      togglePick(s,p.stickers,p.stickers.at(-1),'buddy');
      togglePick(s,p.stickers,p.stickers[0],'favorite');
    }
    const picks=readShelf(s,p.stickers);
    const award=awardLocalRound(restored.progress,[],'hebrew',4,null,id,6);
    const {progress,awarded}=retainLocalAlbum(s,null,award.progress,award.awarded);
    assert.ok(p.stickers.every(id=>progress.stickers.includes(id)));
    assert.equal(progress.stickers.length,Math.min(1000,n+1));
    assert.deepEqual(readShelf(s,progress.stickers),picks);
    assert.equal(awardLocalRound(progress,awarded,'hebrew',4,null,id,6).sticker,null);
    s.setItem(GAME_KEY,JSON.stringify({progress:p}));
    assert.throws(()=>restoreAlbum(s,null,progress,awarded,backup),/different_album/);
    assert.deepEqual(retainLocalAlbum(s,null,p,[]).progress,progress);
  });
}
test('a linked 206-sticker album keeps a pending offline award after reopening and refuses a local replacement', async()=>{
  const s=storage(),p=sample(206),id=crypto.randomUUID();
  const code='2AB3CD4EF5GH6JK7MN8PQ9RS';
  s.setItem(FAMILY_KEY,JSON.stringify({device:crypto.randomUUID(),code,own:p,confirmed:p,remote:p}));
  const open=()=>new SharedAlbum({storage:s,config:{},fetcher:async()=>{throw Error('offline');}});
  const a=open();
  const won=a.complete('math',3,null,id,6);
  await a.flush();
  const b=open();
  assert.equal(b.progress.stickers.length,207);
  assert.deepEqual(new Set(b.progress.stickers),new Set([...p.stickers,won.sticker]));
  assert.equal(b.complete('math',3,null,id,6).sticker,null);
  assert.throws(()=>restoreAlbum(s,null,p,[],{progress:sample(25)}),/scope_changed/);
  await b.flush();
});
