import { uiIcon } from './art.js';
import { hebrewText } from './hebrew-display.js';
import { mountDrag, suppressFollowupClick } from './drag.js';
import { newLab, labMove, friends } from './lab-model.js';
import { labScene } from './lab-scenes.js';

export function mountLab(root, { game, answers, nikud, say, stop, playInstrument, exit }) {
  const id = game.id, events = new AbortController(), { signal } = events;
  const text = line => hebrewText(line, nikud);
  let state = newLab(id,answers), voice, timer, drop;

  root.innerHTML = text(`<section class="lab-panel" data-workbench="${id}">
    <div class="lab-nav"><button type="button" class="text-button" data-lab="exit">${uiIcon('arrow')} חֲזָרָה לַמִּשְׂחָק</button>
      <button type="button" data-lab="reset">${uiIcon('again')} מֵחָדָשׁ</button></div>
    <div class="lab-card">
      <header class="lab-header"><div><small>מִשְׂחָק חָפְשִׁי</small><h1 tabindex="-1">${game.title}</h1></div>
      <button class="circle-button" data-action="replay" aria-label="שְׁמִיעַת הַתּוֹצָאָה">${uiIcon('sound')}</button></header>
      <p class="lab-invitation"></p><div class="lab-world"></div>
      <p class="lab-observation" role="status"></p><div class="lab-controls"></div>
    </div></section>`);
  const panel = root.querySelector('.lab-panel');
  const world = panel.querySelector('.lab-world'), controls = panel.querySelector('.lab-controls');
  function draw(previous, sliding = false) {
    const view = labScene(id,state,previous);
    voice = view.voice;
    panel.querySelector('.lab-invitation').textContent = text(view.prompt);
    world.innerHTML = text(view.scene);
    panel.querySelector('.lab-observation').textContent = text(view.message);
    if (!sliding) controls.innerHTML = text(view.tools);
    // Keep the captured slider in the document until the finger lifts.
    else if (id === 'melting') {
      const template = document.createElement('template');
      template.innerHTML = text(view.tools);
      controls.querySelector('.lab-go').replaceWith(template.content.querySelector('.lab-go'));
    }
  }
  function pause() {
    clearTimeout(timer);
    if (state.playing >= 0) {
      state = labMove(id,state,'stop');
      draw();
    }
  }
  function replay() { pause(); return say(voice); }
  function change(action,value,button) {
    const previous = state;
    if (action === 'exit') { exit(); return; }
    if (action === 'reset') { pause(); state = newLab(id, answers); }
    else state = labMove(id,state,action,value);
    if (previous === state) return;
    const sliding = button?.matches('[data-slider]');
    if (!sliding) { clearTimeout(timer); stop(); }
    const focused = panel.contains(document.activeElement) ? document.activeElement : null;
    draw(action === 'reset' ? null : previous, sliding);
    if (focused && !focused.isConnected) {
      const target = [...panel.querySelectorAll('[data-lab]:enabled')].find(candidate =>
        candidate.dataset.lab === focused.dataset.lab && candidate.dataset.value === focused.dataset.value);
      (target || panel.querySelector('.lab-go:enabled') || controls.querySelector('button:enabled') ||
        panel.querySelector('h1')).focus({preventScroll:true});
    }
    if (sliding) return;
    if (state.playing >= 0) {
      playInstrument(state.score[state.playing]);
      timer = setTimeout(() => change('beat'), 820);
    } else if (action === 'note') playInstrument(value);
    else if (action === 'guest' || action === 'actor') say('he-' + value);
    else if (!['beat','undo','stop','reset','tool'].includes(action)) say(voice);
  }
  function activate(button) {
    const action = button.dataset.lab, value = button.dataset.value;
    if (action === 'throw') change('pass',friends[(friends.indexOf(state.holder)+1)%friends.length]);
    else if (action === 'drop') {
      change('drop',drop || {x:50,y:50}); drop = null;
    } else change(action,['time','distance','load'].includes(action) ? Number(value) : value,button);
  }
  const allowClick = mountDrag(panel,{
    sources:'[data-lab-drag]', targets:'[data-landing]', signal,
    onTouchTap(button) { suppressFollowupClick(panel); activate(button); },
    onDrop(button,target) {
      suppressFollowupClick(panel);
      if (button.dataset.lab === 'throw') change('pass',target.dataset.landing);
      else activate(button);
    },
  });
  panel.addEventListener('pointerdown',event => {
    drop = null;
    const dish = event.target.closest('.lab-dish');
    if (!dish) return;
    const box = dish.querySelector('.tsc-surface').getBoundingClientRect();
    drop = { x:100*(event.clientX-box.left)/box.width, y:100*(event.clientY-box.top)/box.height };
  }, {signal});
  panel.addEventListener('keydown',()=>{ drop=null; },{signal});
  panel.addEventListener('click',event => {
    const button = event.target.closest('[data-lab]');
    if (!button || button.disabled || !allowClick(event,button)) return;
    event.stopPropagation();
    activate(button);
  },{signal});
  panel.addEventListener('input',event => {
    if (event.target.dataset.slider) change(event.target.dataset.slider,Number(event.target.value),event.target);
  },{signal});
  panel.addEventListener('change',event => { if (event.target.dataset.slider) replay(); },{signal});
  document.addEventListener('visibilitychange',()=>{ if (document.hidden) pause(); },{signal});
  draw();
  return { replay, pause, destroy() { clearTimeout(timer); events.abort(); } };
}
