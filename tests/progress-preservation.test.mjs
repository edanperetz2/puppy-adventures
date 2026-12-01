import test from 'node:test';
import assert from 'node:assert/strict';
import { finishSession, freshProgress } from '../dist/engine.js';
import { STICKERS } from '../dist/content.js';
import { SharedAlbum } from '../dist/sync.js';
import { FAMILY_KEY } from '../dist/profiles.js';
import { localScope, mergeAwards, recoverAwards, rememberAward, retainLocalAlbum } from '../dist/progress-preservation.js';

function memory() {
  const values = new Map();
  return {get length(){return values.size;},key:i=>[...values.keys()][i],getItem:k=>values.get(k) ?? null,
    setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
}
function baseline() {
  const p=freshProgress();
  p.sessions=p.missions.hebrew=100; p.stars=p.skills.hebrew.correct=600;
  p.stickers=STICKERS.slice(0,100);
  return p;
}
const code='2AB3CD4EF5GH6JK7MN8PQ9RS';
const offline=()=>Promise.reject(new Error('offline'));

test('overlapping local awards recover both unique results even if two tabs wrote the same snapshot count',()=>{
  const storage=memory(), initial=baseline(), scope=localScope(null);
  const left=crypto.randomUUID(),right=crypto.randomUUID();
  const p1=finishSession(initial,'english',1,null,6).progress, p2=finishSession(initial,'math',0,null,6).progress;
  rememberAward(storage,scope,'english',1,null,left,6);
  rememberAward(storage,scope,'math',0,null,right,6);
  const merged=mergeAwards(storage,scope,p1,[left],p2,[right]);
  assert.equal(merged.progress.sessions,102);
  assert.deepEqual(merged.progress.stickers,STICKERS.slice(0,102));
  assert.equal(merged.progress.missions.english,1); assert.equal(merged.progress.missions.math,1);
  const reopened=recoverAwards(storage,scope,p2,[right]);
  assert.equal(reopened.progress.sessions,102);
  assert.equal(recoverAwards(storage,scope,reopened.progress,reopened.awarded).progress.sessions,102);
  assert.equal(recoverAwards(storage,localScope(crypto.randomUUID()),freshProgress(),[]).progress.sessions,0);
});

test('two open tabs of the same linked device keep offline contributions, round IDs and original stickers', async()=>{
  const storage=memory(), device=crypto.randomUUID(), original=baseline();
  storage.setItem(FAMILY_KEY,JSON.stringify({device,code,own:original,confirmed:original,remote:original}));
  const open=()=>new SharedAlbum({storage,config:{},fetcher:offline});
  const a=open(),b=open(),one=crypto.randomUUID(),two=crypto.randomUUID();
  assert.equal(a.complete('english',0,null,one,6).progress.sessions,101);
  assert.equal(b.complete('math',0,null,two,6).progress.sessions,102);
  assert.equal(a.complete('math',0,null,two,6).sticker,null);
  await Promise.all([a.flush(),b.flush()]);
  const report=open();
  assert.deepEqual(report.progress.stickers,STICKERS.slice(0,102));
  assert.deepEqual(new Set(report.state.completedIds),new Set([one,two]));
});

test('a late sync response in a different tab cannot reinstate a disconnected or newly paired album',async()=>{
  for(const replacement of [null,crypto.randomUUID()]){
    const storage=memory(),state={device:crypto.randomUUID(),code,own:baseline(),confirmed:baseline(),remote:baseline()};
    storage.setItem(FAMILY_KEY,JSON.stringify(state));
    let release;
    const a=new SharedAlbum({storage,config:{},fetcher:()=>new Promise(resolve=>{release=resolve;})});
    const b=new SharedAlbum({storage,config:{},fetcher:offline});const request=a.flush();
    b.disconnect();
    if(replacement) storage.setItem(FAMILY_KEY,JSON.stringify({...state,device:replacement}));
    release(new Response(JSON.stringify(baseline()),{status:200}));await request;
    assert.equal(JSON.parse(storage.getItem(FAMILY_KEY))?.device || null,replacement);
    assert.equal(a.linked,false);
  }
});

test('recovered postcards retain nonsequential legacy stickers and the original practice scoring',()=>{
  const storage=memory(),original=baseline(),id=crypto.randomUUID(),scope=localScope(null);
  original.stickers.push(STICKERS[429]);
  const activity=null;
  const expected=finishSession(original,'letters',0,activity,6).progress;
  rememberAward(storage,scope,'letters',0,activity,id,6);
  const reopened=recoverAwards(storage,scope,original,[]);
  assert.deepEqual(reopened.progress,expected);
  assert.ok(reopened.progress.stickers.includes(STICKERS[429]));
  assert.equal(reopened.progress.skills.letters.correct,original.skills.letters.correct+6);
  assert.deepEqual(reopened.progress.letterPractice,original.letterPractice);
});

test('an old tab writing an 80-sticker snapshot cannot erase the protected 100-sticker album or a new award',()=>{
  const storage=memory(),epoch=null,original=baseline();
  original.sessions=original.missions.hebrew=99;
  original.stickers=STICKERS.slice(0,99).concat(STICKERS[660]);
  retainLocalAlbum(storage,epoch,original,[]);
  const old=baseline();old.sessions=old.missions.hebrew=80;old.stickers=STICKERS.slice(0,80);
  const reopened=retainLocalAlbum(storage,epoch,old,[]);
  assert.deepEqual(reopened.progress.stickers,original.stickers);
  const id=crypto.randomUUID();rememberAward(storage,localScope(epoch),'english',0,null,id,6);
  const withAward=retainLocalAlbum(storage,epoch,old,[]);
  assert.equal(withAward.progress.stickers.length,101);
  for(const sticker of original.stickers)assert.ok(withAward.progress.stickers.includes(sticker));
  assert.deepEqual(retainLocalAlbum(storage,epoch,old,[]).progress,withAward.progress);
  const reset=retainLocalAlbum(storage,crypto.randomUUID(),freshProgress(),[]);
  assert.equal(reset.progress.stickers.length,0);assert.deepEqual(reset.awarded,[]);
});
