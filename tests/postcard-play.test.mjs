import test from 'node:test';
import assert from 'node:assert/strict';
import { postcardPlay as game } from '../dist/postcard-play.js';
import { STICKERS } from '../dist/stickers.js';
import { CLIPS } from '../dist/content.js';

function round(stickers = Object.freeze(STICKERS.slice(0,100))) {
  const ctx = {index:0, solved:false, nikud:true, stickers, data:game.create(() => .47), last:[], saves:0,
    solve() { this.solved = true; this.save(); },
    say(...ids) { this.last = ids; }, save() { this.saves++; }, render() {},
  };
  function next(action, value) {
    assert.equal(ctx.solved,false);
    game.act(ctx,action,value);
    assert.equal(ctx.solved,true);
    ctx.data = JSON.parse(JSON.stringify(ctx.data));
    assert.equal(game.valid(ctx.data),true);
    if (ctx.index < 5) { ctx.index++; ctx.solved = false; }
  }
  return {ctx, next};
}

test('six postcard steps preserve the selected sticker, recipient, and actual writing after reopening', () => {
  const {ctx,next} = round(), original = [...ctx.stickers];
  assert.ok(game.valid(ctx.data));
  next('friend','stitch');
  const animal = ctx.data.choices[0];
  next('animal',animal);
  assert.deepEqual(ctx.last,['he-'+animal]);
  assert.equal(CLIPS['he-'+animal].lang,'he-IL');
  game.act(ctx,'decorate',STICKERS[101]);
  assert.equal(ctx.solved,false);
  next('decorate',STICKERS[37]);
  next('mode','copy');
  assert.match(game.view(ctx),/data-post-pad/);
  game.act(ctx,'finish-writing','');
  assert.equal(ctx.solved,false);
  ctx.data.ink = [[[255,41],[262,58],[267,76]],[[215,63],[192,71]]];
  next('finish-writing','');
  assert.match(game.view(ctx),/M255 41 L262 58 L267 76/);
  game.act(ctx,'send','');
  assert.equal(ctx.solved,false);
  game.act(ctx,'stamp','');
  assert.equal(ctx.solved,false);
  assert.match(game.view(ctx),/data-play="send"/);
  next('send','');
  assert.equal(ctx.index,5);
  assert.equal(ctx.data.sent,true);
  assert.deepEqual(ctx.stickers,original);
  assert.equal(ctx.data.decoration,STICKERS[37]);
  const saved = game.keepsake({...ctx,data:JSON.parse(JSON.stringify(ctx.data))});
  assert.match(saved,/home-stitch.webp/);
  assert.match(saved,/M215 63 L192 71/);
  assert.match(saved,/post-decal/);
  assert.match(saved,/post-stamp/);
  const saves=ctx.saves;
  game.act(ctx,'send','');
  assert.equal(ctx.saves,saves);
});

test('a new album can send a card and a full album can reach every earned sticker in bounded pages', () => {
  for (const stickers of [Object.freeze([]), Object.freeze([...STICKERS])]) {
    const {ctx,next} = round(stickers);
    next('friend','luli');
    next('animal',ctx.data.choices[0]);
    const options = html => [...html.matchAll(/data-play="decorate" data-value="([^"]+)"/g)].map(hit=>hit[1]);
    const seen = new Set(options(game.view(ctx)));
    if (stickers.length) {
      assert.equal(seen.size,6);
      assert.match(game.view(ctx),/data-post-page/);
      for (let page=1;page<Math.ceil(stickers.length/6);page++) {
        game.act(ctx,'page',String(page));
        options(game.view(ctx)).forEach(id=>seen.add(id));
      }
      assert.deepEqual(new Set(stickers),seen);
    } else assert.deepEqual([...seen],['heart','flower','star']);
    next('decorate',[...seen].at(-1));
    assert.equal(stickers.length,ctx.stickers.length);
  }
});

test('the same printed forms appear in RTL tracing, copy and optional memory hints', () => {
  for (const mode of ['trace','copy','memory']) {
    const {ctx,next} = round(); ctx.nikud=false;
    next('friend','pikachu');
    const animal=ctx.data.choices[0];next('animal',animal);next('decorate','dog');next('mode',mode);
    const label=CLIPS['he-'+animal].text.replace(/\p{M}/gu,'');
    const view=game.view(ctx);
    assert.equal(view.includes('post-model-lines'),mode==='trace');
    assert.equal(view.includes('post-word-model'),mode==='copy');
    assert.equal(game.heading(ctx),mode==='memory'?'כותבות מהזיכרון':label);
    if(mode==='memory') {
      game.act(ctx,'peek','');assert.equal(game.heading(ctx),label);
      game.act(ctx,'peek','');assert.equal(game.heading(ctx),'כותבות מהזיכרון');
    }
    game.act(ctx,'keyboard','');
    ctx.data.typed='א';game.act(ctx,'finish-writing','');
    assert.equal(ctx.solved,false);
    ctx.data.typed=label;next('finish-writing','');
    assert.ok(game.view(ctx).includes(label));
  }
});

test('rejects invalid saved selections and preserves a real in-progress mark', () => {
  const d=game.create();
  assert.equal(game.valid({...d,friends:['cat','<img>','luli']}),false);
  assert.equal(game.valid({...d,sent:true}),false);
  assert.equal(game.valid({...d,typed:'<script>'}),false);
  const {ctx,next}=round();
  next('friend','stitch');next('animal',ctx.data.choices[0]);next('decorate','boat');next('mode','copy');
  ctx.data.ink=[[[105.7,10.3],[106,35.4]]];
  assert.ok(game.valid(JSON.parse(JSON.stringify(ctx.data))));
  game.act(ctx,'undo','');
  assert.deepEqual(ctx.data.ink,[]);
});
