import { WORDS, COLORS } from './content.js';
import { art, uiIcon } from './art.js';
import { shuffle } from './answer-order.js';
import { paintedReadingObject } from './reading-scenes.js';
import { mountDrag, suppressFollowupClick } from './drag.js';
import { hebrewText } from './hebrew-display.js';

const bank = new Map(WORDS.map(word => [word.id, word]));
const home = WORDS.filter(word => word.family?.startsWith('world-home-'));
const outside = WORDS.filter(word => word.family?.startsWith('world-outside-') && word.scene.action !== 'walk');
const coords = {on:[64,36], under:[62,76], near:[13,75]};
const places = {on:'עַל', under:'מִתַּחַת', near:'לְיַד'};
const inks = {red:'#d34d64', blue:'#377db3', green:'#468551', yellow:'#e6bb34', purple:'#8d62ad', pink:'#d98ab0'};
const colors = new Map(COLORS.map(color => [color.id, color]));
const logo = '<img class="detective-stitch" src="./assets/home-stitch.webp" width="70" height="70" alt="סטיץ׳">';
const pick = (list, rng) => list[Math.floor(rng() * list.length)];

function alternatives(word, field) {
  const {scene} = word;
  const pool = scene.kind === 'nature' ? outside : home;
  return pool.filter(other => other !== word && Object.entries(scene).every(([key,value]) =>
    key === field ? other.scene[key] !== value : other.scene[key] === value));
}

function makeCase(field, used, rng, first, last) {
  const pool = field === 'animal' ? outside : home;
  const key = field === 'animal' ? 'object' : field;
  const candidates = pool.filter(w => !used.some(old => old.scene.object === w.scene.object)
    && (!last || w.scene.anchor !== used[0].scene.anchor && w.scene.position !== used[0].scene.position));
  const target = first ? bank.get('picture-world-balloon-green-under-chair') : pick(candidates,rng);
  const options = shuffle(alternatives(target,key),rng);
  const wrong = first ? options.find(w => w.scene.position === 'on') : options[0];
  // On the canvas the two empty locations are both available. In the palette one
  // alternative remains incorrect, even when there's only one other similar animal.
  const decoy = options.find(w => w.scene[key] !== wrong.scene[key]) || wrong;
  const optionsIds = shuffle([target.id, decoy.id],rng);
  used.push(target);
  return {field,target:target.id,wrong:wrong.id,options:optionsIds};
}

function create(rng = Math.random, firstPlay = false) {
  const used = [];
  const middle = shuffle(['color','object','animal','color'],rng);
  if (middle[0] === middle[1] || middle[1] === middle[2] || middle[2] === middle[3]) {
    const others = middle.filter(type => type !== 'color');
    middle.splice(0,4,'color',others[0],'color',others[1]);
  }
  const cases = ['position',...middle,'position'].map((field,i) => makeCase(field,used,rng,i === 0 && firstPlay,i === 5));
  return {cases,selected:false,retry:false};
}
function valid(data) {
  return Array.isArray(data?.cases) && data.cases.length === 6 && data.cases.every(q => {
    if (!q || !['position','color','object','animal'].includes(q.field)) return false;
    const word=bank.get(q.target), wrong=bank.get(q.wrong);
    if (!word || !wrong || !Array.isArray(q.options) || q.options.length !== 2 || !q.options.includes(q.target)) return false;
    const allowed = alternatives(word,q.field === 'animal' ? 'object' : q.field);
    return allowed.includes(wrong) && q.options.every(id => id === q.target || allowed.includes(bank.get(id)));
  });
}
const current = ctx => ctx.data.cases[ctx.index];
const line = (word,nikud) => nikud ? word.pointed : word.he;
const hintKey = field => field === 'position' ? 'detective-move' : field === 'color' ? 'detective-color' : 'detective-object';
function cue(ctx) {
  const q=current(ctx);
  return ctx.solved ? ['correct-1'] : [...(ctx.index === 0 ? ['detective-start'] : []), hintKey(q.field)];
}
function heading(ctx) { return line(bank.get(current(ctx).target),ctx.nikud); }
function view(ctx) {
  const q=current(ctx), target=bank.get(q.target), drawing=bank.get(ctx.solved?q.target:q.wrong);
  const text=t=>hebrewText(t,ctx.nikud);
  const movable=q.field==='position'&&!ctx.solved;
  const location=drawing.scene.position;
  const point=p=>`style="--x:${coords[p][0]}%;--y:${coords[p][1]}%"`;
  function zone(position) {
    const {object,color,anchor}=target.scene;
    const sentence=bank.get(`picture-world-${object}-${color}-${position}-${anchor}`);
    const placeName=line(sentence,ctx.nikud).split(' ').slice(-2).join(' ').replace('.','');
    return `<button type="button" class="detective-zone" ${point(position)} data-play="place" data-value="${position}" aria-label="${placeName}"><span>${text(places[position])}</span></button>`;
  }
  const label=bank.get(drawing.scene.object)?.he || drawing.he.split(' ')[0];
  let buttons='';
  if (!ctx.solved && !movable) {
    buttons=q.options.map(id=>{
      const w=bank.get(id),value=w.scene[q.field==='animal'?'object':q.field];
      const item=q.field==='color'?colors.get(value):bank.get(value);
      const title=item ? (ctx.nikud?item.pointed||item.he:item.he) : line(w,ctx.nikud).split(' ')[0];
      const sample = q.field==='color'? `<i class="detective-swatch" style="--ink:${inks[value]}"></i>`:art(value);
      return `<button type="button" class="detective-choice" data-play="repair" data-value="${id}">${sample}<span>${title}</span></button>`;
    }).join('');
  }
  return `<div class="detective-work"><div class="detective-intro">${logo}<p aria-live="polite">${ctx.solved ? text('הַצִּיּוּר מַתְאִים לַמִּשְׁפָּט!') : text(ctx.data.retry?'נִקְרָא שׁוּב וּנְנַסֶּה.':q.field==='position'?'לְאָן נָזִיז אֶת הַחֵפֶץ?':q.field==='color'?'אֵיזֶה צֶבַע מַתְאִים?':'מָה חָסֵר בַּצִּיּוּר?')}</p></div>
  <div class="detective-paper"><div class="detective-canvas" dir="ltr">
    <div class="detective-illustration" role="img" aria-label="${line(drawing,ctx.nikud)}">${art(drawing.id)}</div>
    ${movable?Object.keys(places).filter(p=>p!==location).map(zone).join('')+`<button type="button" class="detective-piece" ${point(location)} data-play="select" aria-label="${label}" aria-pressed="${ctx.data.selected}"><span aria-hidden="true">${paintedReadingObject(drawing.scene.object,drawing.scene.color,art(drawing.scene.object))}</span></button>`:''}
  </div></div>${buttons?`<div class="detective-choices">${buttons}</div>`:''}
  <button type="button" class="text-button detective-read" data-play="read">${uiIcon('sound')}${text('שִׁמְעִי אֶת הַמִּשְׁפָּט')}</button></div>`;
}
function act(ctx,action,value) {
  const q=current(ctx);
  if(action==='read') {ctx.say('he-'+q.target);return;}
  if(ctx.solved) return;
  if(action==='select' && q.field==='position') {ctx.data.selected=true;ctx.save();ctx.render();return;}
  const destination=action==='place' && q.field==='position' && Object.hasOwn(places,value);
  const repair=action==='repair' && q.field!=='position' && q.options.includes(value);
  if(!destination&&!repair)return;
  const correct=destination ? value===bank.get(q.target).scene.position : value===q.target;
  if(correct){ctx.data.selected=false;ctx.data.retry=false;ctx.solve();ctx.say('correct-1');}
  else{ctx.data.retry=true;ctx.help();ctx.save();ctx.render();ctx.say('try-again',hintKey(q.field));}
}
function mount(ctx,root) {
  if(ctx.solved||current(ctx).field!=='position')return;
  const control=new AbortController();
  const accepts=mountDrag(root,{sources:'.detective-piece',targets:'.detective-zone',signal:control.signal,
    onDrop:(_,target)=>{suppressFollowupClick(root);act(ctx,'place',target.dataset.value);},
    onTouchTap:()=>{suppressFollowupClick(root);act(ctx,'select');}});
  root.addEventListener('click',e=>{const b=e.target.closest('.detective-piece');if(b&&!accepts(e,b))e.stopImmediatePropagation();},{capture:true,signal:control.signal});
  return ()=>control.abort();
}
export const detectivePlay={id:'detective',title:'בַּלָּשִׁית הַסִּפּוּרִים',icon:'picture-world-balloon-green-under-chair',create,valid,cue,heading,view,act,mount};
