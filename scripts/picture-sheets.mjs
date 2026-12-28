import { createHash } from 'node:crypto';
import { paintedReadingObject, sleepingReadingAnimal } from '../dist/reading-scenes.js';

// Keep the adventure shortcuts visible without a sheet request on home.
const homeIcons = new Set(['hammer', 'basket', 'fox', 'train']);

// Only move self-contained drawings. Preserve markup for every illustration
// recolored by a lesson, with moving parts or with its own scoped definitions.
export function pictureSheet(bank) {
  const groups = [];
  const inline = {};
  for (const [key, body] of Object.entries(bank)) {
    if (homeIcons.has(key) || !/^[a-z0-9-]+$/.test(key) || /\b(id|class|style|href)=|url\(|var\(/.test(body)
      || paintedReadingObject(key, 'red', body) !== body || sleepingReadingAnimal(body) !== body) {
      inline[key] = body;
    } else {
      groups.push(`<g id="pic-${key}">${body}</g>`);
    }
  }
  const contents = `<svg xmlns="http://www.w3.org/2000/svg"><!-- Twemoji, CC BY 4.0. See assets/Twemoji-LICENSE.txt --><defs>${groups.join('')}</defs></svg>`;
  const hash = createHash('sha256').update(contents).digest('hex').slice(0,16).toUpperCase();
  const url = `./game-${hash}.svg`;
  const drawings = Object.fromEntries(Object.keys(bank).map(key => [
    key, inline[key] ?? `<use href="${url}#pic-${key}"/>`,
  ]));
  return { url, contents, drawings };
}
