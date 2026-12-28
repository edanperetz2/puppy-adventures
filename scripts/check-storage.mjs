import { appendFile, readdir, stat } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// Vercel's team meter is available in the Usage dashboard. A public GitHub
// job needs no Vercel account access to monitor the build and release trend.
const gb = 1e9;
const day = 86400000;
const dashboard = 'https://vercel.com/edanperetz/~/usage';
const projectUrl = 'https://vercel.com/edanperetz/puppy-adventures/';
const historyQuery = `query {
  repository(owner:"edanperetz2",name:"puppy-adventures") {
    defaultBranchRef {
      target { ... on Commit {
        history(first:100) {
          pageInfo { hasNextPage }
          nodes { committedDate status { contexts { context state createdAt targetUrl creator { login } } } }
        }
      } }
    }
  }
}`;

async function mainHistory() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw Error('A GitHub read token is required for the release history.');
  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query: historyQuery }),
  });
  if (!response.ok) throw Error('GitHub release history unavailable.');
  const { data, errors } = await response.json();
  if (errors?.length) throw Error('GitHub status access failed. Check the workflow permissions.');
  return data.repository.defaultBranchRef.target.history;
}

export async function outputBytes(directory) {
  let bytes = 0;
  for (const file of await readdir(directory, { recursive: true })) {
    const info = await stat(new URL(file, directory));
    if (info.isFile()) bytes += info.size;
  }
  return bytes;
}

export function estimateStorage(bytes, history, now = Date.now()) {
  if (!Number.isSafeInteger(bytes) || bytes < 1e6) throw Error('Missing or incomplete game build.');
  const seen = new Set();
  let recent = 0;
  // Use a full month plus two days of cleanup lag even under shorter
  // retention. GitHub statuses can outlive a deleted deployment.
  const cutoff = now - 32 * day;
  for (const commit of history.nodes) {
    for (const status of commit.status?.contexts || []) {
      if (status.context !== 'Vercel' || status.state !== 'SUCCESS' ||
          status.creator?.login !== 'vercel' || !status.targetUrl?.startsWith(projectUrl) ||
          seen.has(status.targetUrl)) continue;
      if (!Number.isFinite(Date.parse(status.createdAt))) throw Error('Missing deployment date.');
      seen.add(status.targetUrl);
      if (Date.parse(status.createdAt) >= cutoff) recent++;
    }
  }
  if (!seen.size || (history.pageInfo.hasNextPage &&
      (seen.size < 10 || Date.parse(history.nodes.at(-1).committedDate) >= cutoff))) {
    throw Error('Incomplete Vercel history. Review Deployment Storage in Vercel Usage.');
  }
  // Allow for ten recent releases and the larger pre-2.38.1 output.
  const releases = Math.max(recent, Math.min(10, seen.size));
  const estimate = releases * Math.max(bytes, 186312526);
  return { bytes, releases, estimate, alert: estimate >= 7 * gb || bytes > 200e6 };
}

async function report() {
  const bytes = await outputBytes(new URL('../site/', import.meta.url));
  const { releases, estimate, alert } = estimateStorage(bytes, await mainHistory());
  const lines = [
    '## Puppy Adventures deployment storage',
    '',
    '- Measured build output ' + (bytes / 1e6).toFixed(2) + ' MB',
    '- Estimated storage for ' + releases + ' main releases is ' + (estimate / gb).toFixed(2) + ' GB',
    '- Review threshold of 7 GB for this game or 200 MB per build',
    '',
    'This estimate uses successful GitHub statuses and a 32-day window. Deleted builds can still appear. ' +
      'Previews, manual deployments, other projects and longer retention can raise actual team usage.',
    '[Check the team total in Vercel Usage](' + dashboard + ').',
  ];
  console.log(lines.join('\n'));
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, lines.join('\n') + '\n');
  if (alert) throw Error('Storage review threshold reached. Verify team usage and preserve live and rollback releases.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await report();
}
