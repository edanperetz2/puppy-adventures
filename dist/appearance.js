// Visual preferences belong to the device, independently of paired family albums.
function read(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
}
function remember(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Keep the choice for this visit. */ }
}

const themeKey = 'puppy-appearance';
const layoutKey = 'puppy-mission-layout';
const root = document.documentElement;
export const isClassic = () => root.dataset.theme === 'classic';

function applyTheme(theme) {
  root.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]').content = isClassic() ? '#f0f5ec' : '#f6f6ff';
}
applyTheme(read(themeKey) === 'classic' ? 'classic' : 'orbit');
root.dataset.layout = read(layoutKey) === 'list' ? 'list' : 'grid';

export function switchTheme() {
  applyTheme(isClassic() ? 'orbit' : 'classic');
  remember(themeKey, root.dataset.theme);
}

const paths = {
  palette: '<path d="M12 3a9 9 0 1 0 0 18c2 0 3-1.5 2-3.2s-.6-3.8 2.2-3.8H18c5 0 4-11-6-11Z"/><path stroke-width="3.3" d="M7 12h.01M10 8h.01M15 8h.01"/>',
  map: '<path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2ZM9 3v16m6-14v16"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  list: '<path d="M3 6h12M3 12h12M3 18h12M20 6h.2M20 12h.2M20 18h.2"/>',
  stars: '<path fill="currentColor" stroke="none" d="M10 2Q11 11 20 12Q11 13 10 22Q9 13 0 12Q9 11 10 2M19 0Q20 4 24 5Q20 6 19 10Q18 6 14 5Q18 4 19 0M20 16Q20 19 24 20Q20 21 20 24Q19 21 16 20Q19 19 20 16"/>',
  play: '<path fill="currentColor" d="M6 5Q6 2 9 4L20 11Q22 12 20 13L9 20Q6 22 6 19Z"/>',
};
export function icon(name) {
  return `<svg class="ui-icon orbit-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
export function themeButton() {
  const label = isClassic() ? 'לעיצוב החדש' : 'לעיצוב הקלאסי';
  return `<button class="theme-button" type="button" data-action="appearance" title="${label}" aria-label="${label}">${icon('palette')}</button>`;
}
export function layoutPicker() {
  const option = (layout, label) => `<button type="button" data-action="layout" data-layout="${layout}" title="${label}" aria-label="${label}" aria-pressed="${root.dataset.layout === layout}">${icon(layout)}</button>`;
  return `<div class="layout-picker orbit-only" role="group" aria-label="תצוגת המשחקים">${option('grid','תצוגת כרטיסים')}${option('list','תצוגת רשימה')}</div>`;
}
export function setLayout(button) {
  root.dataset.layout = button.dataset.layout;
  remember(layoutKey, root.dataset.layout);
  for (const option of button.parentElement.children) {
    option.setAttribute('aria-pressed', String(option === button));
  }
}
