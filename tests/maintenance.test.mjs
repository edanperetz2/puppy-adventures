import test from 'node:test';
import assert from 'node:assert/strict';
import { checkSync } from '../scripts/check-sync.mjs';
import { estimateStorage } from '../scripts/check-storage.mjs';

test('health check only sends null identifiers and expects the database validation response', async () => {
  const paths = [];
  await checkSync(async (url, init) => {
    assert.equal(init.redirect, 'error');
    const path = new URL(url).pathname;
    paths.push(path);
    if (path === '/auth/v1/health') return Response.json({version:'1'});
    const body = JSON.parse(init.body);
    assert.equal(body.access_code, null);
    assert.deepEqual(body, path.endsWith('_album')
      ? { access_code:null, device_key:null, device_totals:null, create_album:false }
      : { access_code:null, writer_key:null, observations:[], park_changes:{} });
    return Response.json({code:'22023',message:'invalid_album_code'}, {status:400});
  });
  assert.deepEqual(paths, ['/auth/v1/health','/rest/v1/rpc/puppy_sync_album','/rest/v1/rpc/puppy_sync_learning']);
});

test('paused service, unrelated client errors, gateway success and missing learning RPC all fail the check', async () => {
  await assert.rejects(checkSync(async () => new Response(null, {status:503})), /health/);
  for (const status of [200, 400, 401, 404, 503]) {
    await assert.rejects(checkSync(async url => {
      if (url.endsWith('health')) return Response.json({version:'1'});
      if (url.endsWith('album')) return Response.json({code:'22023',message:'invalid_album_code'}, {status:400});
      return Response.json({code:'22023', message:'other'}, {status});
    }), /puppy_sync_learning/);
  }
});

const now = Date.now();
function history(n, days = 1) {
  const createdAt = new Date(now - days * 86400000).toISOString();
  return { pageInfo:{hasNextPage:false}, nodes: Array.from({length:n}, (_,i) => ({
    committedDate:createdAt, status:{contexts:[{
      state:'SUCCESS', context:'Vercel', createdAt, creator:{login:'vercel'},
      targetUrl:'https://vercel.com/edanperetz/puppy-adventures/' + i,
    }]},
  })) };
}

test('storage estimates include a release floor and ignore pending, duplicate and unrelated statuses', () => {
  const releases = history(14);
  releases.nodes.push(releases.nodes[0], {status:null});
  const [failed, other, impostor] = releases.nodes.slice(1).map(c => c.status?.contexts[0]);
  failed.state = 'PENDING';
  other.targetUrl = 'https://vercel.com/another/game/23';
  impostor.creator.login = 'unrelated';
  assert.equal(estimateStorage(173e6, releases, now).releases, 11);
  assert.equal(estimateStorage(173e6, history(14, 36), now).releases, 10);
  assert.equal(estimateStorage(173e6, history(14), now).alert, false);
  assert.equal(estimateStorage(173e6, history(38), now).alert, true);
  assert.equal(estimateStorage(201e6, history(1), now).alert, true);
});

test('empty inventory, missing output and truncated recent history never report green', () => {
  assert.throws(() => estimateStorage(173e6, history(0), now));
  assert.throws(() => estimateStorage(0, history(1), now));
  assert.throws(() => estimateStorage(173e6, {...history(100),pageInfo:{hasNextPage:true}}, now));
});
