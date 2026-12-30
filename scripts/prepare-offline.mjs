import { createHash } from 'node:crypto';
import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spellingClips, starterSpelling } from '../dist/lesson-hebrew.js';
import { englishClips } from '../dist/lesson-english.js';
import { lessonSpeech } from '../dist/lesson-voice.js';
import { CLIPS } from '../dist/content.js';
import { STORY_CLUE_CLIPS } from '../dist/story-clue-content.js';
import { WORD_FORM_CLIPS } from '../dist/word-form-audio.js';
import { flightClips } from '../dist/flight-rules.js';
import { trainClips } from '../dist/train-rules.js';
import { PLAY_CUES } from '../dist/play-cues.js';
import { narrationOnsets } from './narration-onsets.mjs';

export const styleLinks = /<link\b[^>]*\brel=["']stylesheet["'][^>]*\bhref=["']([^"']+)["'][^>]*>/g;
export const scriptLinks = /<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*><\/script>/g;
const placeClips = ['number-workshop-ten','number-workshop-add','number-workshop-count'];
const starter = [...placeClips,'welcome', 'meet-friends', 'choose-activity', 'try-again', 'correct-1', 'correct-2', 'correct-3', 'complete', 'complete-all',
  'picture-en-helmet', 'picture-en-hammer', 'picture-en-ladder', 'he-triangle', 'he-house', 'en-blue', 'en-green', 'en-red', 'en-yellow', 'en-orange', 'he-bone',
  'he-hammer', 'he-tree', 'he-bridge', 'he-basket', 'en-rabbit', 'listen-pick-animal', 'picture-en-choose-picture', 'picture-en-truck',
  'number-workshop-count-hint', 'number-0', 'number-1', 'number-2', 'picnic-welcome', 'picnic-finish',
  ...['star','heart','flower','apple','carrot','pear'].map(id => 'he-' + id),
  'profile-good-luck-ariel', 'pikachu-greeting', ...Object.keys(STORY_CLUE_CLIPS), ...Object.keys(WORD_FORM_CLIPS),
  ...flightClips, ...trainClips, ...Object.keys(PLAY_CUES), ...Array.from({length: 7}, (_, i) => 'number-' + (i + 3)),
  ...['cat','dog','fish','horse','rabbit','butterfly','turtle','snail'].map(id => 'he-' + id)];
export const archivedAssets = /^(?:game-guide\.png|game-guide-(?:six|ariel)\.webp|rubik-\d+\.ttf)$/;
// Keep the full development catalog for asset QA and rollback. A release
// downloads only the vocabulary, feedback and parent samples used by 3.0.
const lessonStarter = ['try-again','correct-1','correct-2','correct-3','complete','complete-all',
  'he-apple','en-dog', ...placeClips, ...starterSpelling, ...englishClips];
export const releaseClips = Object.fromEntries([...lessonStarter,...spellingClips].map(id=>[id,CLIPS[id]]));
const narrationFolder = './assets/audio/';

export async function offlineFiles(root, bundle = [], source = root) {
  const html = await readFile(new URL('index.html', root), 'utf8');
  const entryUrls = [...html.matchAll(styleLinks), ...html.matchAll(scriptLinks)].map(match => match[1]);
  const explicitlyLoaded = ['./index.html', './manifest.webmanifest', './narration-mp3.js?v=2', ...entryUrls];
  const sourceModules = bundle.length ? bundle : await findModules(root, entryUrls.filter(url => url.endsWith('.js') || url.includes('.js?')));
  const pictures = (await readdir(new URL('assets/', root)))
    .filter(file => /\.(?:svg|png|jpe?g|webp|woff2|txt|wav)$/.test(file) && !archivedAssets.test(file))
    .map(file => `./assets/${file}`);
  const audio = JSON.parse(await readFile(new URL('assets/audio/manifest.json', source), 'utf8')).clips;
  const clips = bundle.length ? releaseClips : CLIPS;
  const onsets = await narrationOnsets(root, clips, audio);
  const keys = [...Object.keys(clips), 'pikachu-greeting'];
  const localCall = await readFile(new URL(`${narrationFolder}pikachu-greeting.mp3`, root));
  const localHash = createHash('sha256').update(localCall).digest('hex');
  const recordings = Object.fromEntries(keys.map(key => [
    `${narrationFolder}${key}.mp3`, key === 'pikachu-greeting' ? localHash : audio[key].sha256,
  ]));
  const sizes = await Promise.all(Object.keys(recordings).map(url => stat(new URL(url, root)).then(file => file.size)));
  const prompts = Object.values(lessonSpeech).map(clip=>clip.source);
  const initial = bundle.length ? lessonStarter : starter;
  const core = [...new Set([...explicitlyLoaded, ...sourceModules, ...pictures, ...prompts, ...initial.map(key => `${narrationFolder}${key}.mp3`)])];
  const assets = [...new Set(['./', ...core, './offline-core.json', './offline-audio.json', ...Object.keys(recordings)])];
  await Promise.all([
    writeFile(new URL('offline.json', root), JSON.stringify(assets, null, 2) + '\n'),
    writeFile(new URL('offline-core.json', root), JSON.stringify(core, null, 2) + '\n'),
    writeFile(new URL('offline-audio.json', root), JSON.stringify({ bytes: sizes.reduce((total, size) => total + size, 0), recordings, onsets }) + '\n'),
  ]);
  console.log(`${core.length} files for offline startup, ${keys.length} recordings available to download.`);
  return core;
}

async function findModules(root, scripts) {
  const urls = new Set(scripts);
  for (const url of urls) {
    const input = await readFile(new URL(url, root), 'utf8');
    for (const match of input.matchAll(/\b(?:from\s+|import(?:\s*\(\s*|\s+))['"](\.\/[^'"]+\.js(?:\?[^'"]*)?)['"]/g)) urls.add(match[1]);
  }
  return [...urls];
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await offlineFiles(new URL('../dist/', import.meta.url));
}
