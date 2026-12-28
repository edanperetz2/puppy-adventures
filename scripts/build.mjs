import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { basename, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { releaseClips, archivedAssets, offlineFiles, styleLinks, scriptLinks } from './prepare-offline.mjs';
import '../dist/narration-mp3.js';
import { VOCABULARY_ART } from '../dist/vocabulary-art.js';
import { EXPANDED_ART } from '../dist/expanded-art.js';
import { pictureSheet } from './picture-sheets.mjs';

const sheets = new Map([
  ['vocabulary-art.js', { name:'VOCABULARY_ART', ...pictureSheet(VOCABULARY_ART) }],
  ['expanded-art.js', { name:'EXPANDED_ART', ...pictureSheet(EXPANDED_ART) }],
]);

const source = new URL('../dist/', import.meta.url);
const site = new URL('../site/', import.meta.url);
const sourcePath = fileURLToPath(source);
const sitePath = fileURLToPath(site);
await mkdir(site, { recursive: true });
const html = await readFile(new URL('index.html', source), 'utf8');
const stylePaths = [...html.matchAll(styleLinks)].map(match => match[1].split('?')[0]);
const scripts = [...html.matchAll(scriptLinks)];
if (stylePaths.length === 0 || scripts.length !== 1) throw new Error('Expected game styles and one application entry');
const styles = stylePaths.map(path => `@import "${path}";`).join('\n');

const options = { absWorkingDir: sourcePath, outdir: sitePath, entryNames: 'game-[hash]',
  target: ['es2022', 'safari16'], bundle: true, minify: true, metafile: true, write: false, charset: 'utf8' };
const [scriptResult, styleResult] = await Promise.all([
  build({
    ...options, format: 'esm', entryPoints: [scripts[0][1].split('?')[0]],
    plugins: [{ name: 'local-modules', setup(build) {
      // The two largest picture banks can load independently of JavaScript.
      build.onLoad({ filter: /\/(vocabulary-art|expanded-art)\.js$/ }, ({path}) => {
        const { name, drawings } = sheets.get(basename(path));
        return { contents: `export const ${name} = Object.freeze(${JSON.stringify(drawings)});` };
      });
      // Release filenames are content-hashed. A module with an old query
      // suffix is the same source file, and must run just once in the bundle.
      build.onResolve({ filter: /^\.\/.*\.js\?v=/ }, args => ({ path: resolve(args.resolveDir, args.path.split('?')[0]) }));
    } }],
  }),
  build({ ...options, stdin: { contents: styles, resolveDir: sourcePath, loader: 'css' }, external: ['./assets/*'] }),
]);
const [script] = scriptResult.outputFiles;
const [style] = styleResult.outputFiles;
const assets = [script, style].map(file => `./${basename(file.path)}`);
const [scriptUrl, styleUrl] = assets;
for (const {url} of sheets.values()) assets.push(url);
const page = html.replace(styleLinks, (_, path) => path === stylePaths[0] ? `<link rel="stylesheet" href="${styleUrl}">` : '').replace(scriptLinks, `<script type="module" src="${scriptUrl}"></script>`);
// The release already includes bundled modules. Keep the independent worker
// entry points and their imports, including the shared name pronunciation code.
const bundled = new Set(['vocabulary-custom-art.js', ...Object.keys(scriptResult.metafile.inputs), ...Object.keys(styleResult.metafile.inputs)]);
const includedAudio = new Set([...Object.keys(releaseClips),'pikachu-greeting']);
const omit = file => file === 'assets/audio/manifest.json' ||
  (/^assets\/(audio|voice)\/.*\.mp3$/.test(file) && !includedAudio.has(basename(file,'.mp3'))) ||
  (file.startsWith('assets/') && archivedAssets.test(file.slice('assets/'.length))) ||
  (bundled.has(file) && /\.(js|css)$/.test(file) && !/^(name-voice-|narration-mp3\.js$|sw\.js$)/.test(file));

// Also trim these copies from a previous local build. Only touch generated output.
for (const file of await readdir(site, { recursive: true })) {
  if (omit(file.replaceAll('\\', '/')) || (/^game-[A-Z0-9]+\.(js|css|svg)$/.test(file) && !assets.includes(`./${file}`))) {
    await unlink(resolve(sitePath, file));
  }
}
await cp(source, site, { recursive: true, filter: name =>
  !omit(relative(sourcePath, name).replaceAll('\\', '/')) && !/^offline(?:-(?:core|audio))?\.json$/.test(basename(name)) });
await Promise.all([
  writeFile(new URL('index.html', site), page),
  ...Array.from(sheets.values(), ({url,contents}) => writeFile(new URL(url, site), contents)),
  ...[script, style].map(file => writeFile(file.path, file.contents)),
]);
const core = await offlineFiles(site, assets, source);
const { onsets } = JSON.parse(await readFile(new URL('offline-audio.json', site), 'utf8'));
// First visits and browsers without a service worker play the same bytes as
// installed copies. Only the reviewed masters enter the offline download.
const voiceFolder = new URL('assets/voice/', site);
await mkdir(voiceFolder, { recursive: true });
const voiceKeys = Object.keys(releaseClips);
for (let i = 0; i < voiceKeys.length; i += 32) {
  await Promise.all(voiceKeys.slice(i, i + 32).map(async key => {
    const master = await readFile(new URL(`assets/audio/${key}.mp3`, source));
    await writeFile(new URL(`${key}.mp3`, voiceFolder), globalThis.prepareNarrationMp3(master, onsets[key]));
  }));
}
// Changes to an image, the page, or a recording must also update installed copies.
const checksums = await Promise.all([...core, './offline-audio.json'].map(async path => {
  const file = await readFile(new URL(path, site));
  return createHash('sha256').update(path).update(file).digest('hex');
}));
const release = createHash('sha256').update(checksums.join('')).digest('hex').slice(0, 16);
const workerUrl = new URL('sw.js', site);
const worker = (await readFile(workerUrl, 'utf8')).replace(/(const CACHE = '[^']+)';/, `$1-${release}';`);
await writeFile(workerUrl, worker);
console.log(`Production app: ${scriptUrl} and ${styleUrl}`);
