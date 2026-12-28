import { setTimeout as wait } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { SYNC_CONFIG } from '../dist/sync-config.js';

// The first IF in both RPCs rejects a NULL access_code before any album
// lookup, rate counter or write. A real database response distinguishes a
// usable sync backend from an available gateway with a paused database.
const checks = [
  ['puppy_sync_album', { device_key: null, device_totals: null, create_album: false }],
  ['puppy_sync_learning', { writer_key: null, observations: [], park_changes: {} }],
];

export async function checkSync(request = fetch) {
  const origin = new URL(SYNC_CONFIG.url).origin;
  const options = {
    headers: { apikey: SYNC_CONFIG.key, 'Content-Type': 'application/json', 'Cache-Control': 'no-cache' },
    redirect: 'error',
  };
  const health = await request(origin + '/auth/v1/health', { ...options, signal: AbortSignal.timeout(15000) });
  if (health.status !== 200 || !(await health.json()).version) throw new Error('health');
  for (const [rpc, fields] of checks) {
    const response = await request(origin + '/rest/v1/rpc/' + rpc, {
      ...options, method: 'POST', body: JSON.stringify({ access_code: null, ...fields }),
      signal: AbortSignal.timeout(15000),
    });
    if (response.status !== 400) throw new Error(rpc);
    const error = await response.json();
    if (error.code !== '22023' || error.message !== 'invalid_album_code') throw new Error(rpc);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await checkSync();
      console.log('Supabase health and validation passed for both sync functions. No family data requested.');
      break;
    } catch (error) {
      // Log only known stages. Raw HTTP responses and headers stay private.
      const stage = ['health', ...checks.map(([name]) => name)].includes(error.message) ? error.message : 'connection';
      console.error('Sync check failed at %s (attempt %d/3).', stage, attempt);
      if (attempt < 3) await wait(5000 * attempt);
      else {
        console.error('Check the Supabase project status and resume it if paused. Keep existing saves and family links.');
        process.exitCode = 1;
      }
    }
  }
}
