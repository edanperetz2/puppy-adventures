import { art, pup } from './art.js';
import { shuffle } from './answer-order.js';
import { bobFigure } from './builder-art.js';
import { machine, wendyFigure } from './crew-art.js';
import { flightCrew, aircraft } from './flight-art.js';
import { characterPortrait, CHARACTERS } from './characters.js';
import { SESSION_LENGTH } from './adventure.js';
import { baskets } from './lesson-readings.js';

// Props are independent of the right answer. Only the child's own selection
// may appear as cargo before Check. Distinct IDs for the two Dizzys.
const roles={
  rubble:['cube','build'],mix:['gear','mix'],charger:['lightning','launch'],wheeler:['wheel','roll'],
  motor:['hammer','build'],auntie:['flag','lift'],grandpa:['gift','roll'],
  chase:['star','launch'],marshall:['bell','bounce'],skye:['cloud','lift'],rocky:['gear','mix'],
  zuma:['boat','sail'],everest:['snow','sail'],liberty:['balloon','bounce'],ryder:['flag','launch'],
  pikachu:['lightning','spark'],stitch:['shell','sail'],luli:['heart','bounce'],bobi:['ball','roll'],
  tofi:['bone','spark'],neta:['leaf','build'],bob:['hammer','build'],wendy:['pencil','lift'],
  scoop:['cube','lift'],muck:['wheel','roll'],lofty:['star','lift'],roley:['gear','roll'],
  mixer:['flower','mix'],scrambler:['flag','bounce'],jett:['gift','launch'],donnie:['gear','build'],
  dizzy:['heart','lift'],jerome:['lightning','spark'],mira:['fish','sail'],pets:['rainbow','bounce']
};

const lead=(id,name,image)=>({id,name,image,prop:roles[id][0],motion:roles[id][1]});
const trucks={scoop:'סקופ',muck:'מאק',lofty:'לופטי',roley:'רולי',dizzy:'דיזי המערבלת',scrambler:'סקרמבלר'};
const planes={jett:'ג׳ט',donnie:'דוני',dizzy:'דיזי המסוק',jerome:'ג׳רום',mira:'מירה',pets:'סופר פטס'};
export const roster=[
  ...CHARACTERS.map(c=>lead(c.id,c.he,()=>characterPortrait(c))),
  ...Object.entries({luli:'לולי',bobi:'בובי',tofi:'טופי'}).map(([id,name])=>lead(id,name,()=>pup(id))),
  lead('neta','נטע',()=>'<img src="./assets/neta.webp" alt="">'),
  lead('bob','בוב',()=>bobFigure),
  lead('wendy','ונדי',()=>wendyFigure),
  ...Object.entries(trucks).map(([id,name])=>lead(id==='dizzy'?'mixer':id,name,()=>machine(id,'lesson'))),
  ...flightCrew.map(c=>lead(c.id,planes[c.id],()=>aircraft(c.id,'lesson')))
];

let deck=[], recent=[];
export function castRound(rng=Math.random) {
  if(deck.length<SESSION_LENGTH) {
    const refill=shuffle(roster.filter(lead=>!deck.includes(lead)),rng);
    deck.push(...refill.filter(lead=>!recent.includes(lead)),...refill.filter(lead=>recent.includes(lead)));
  }
  recent=deck.splice(0,SESSION_LENGTH);
  return recent;
}

function cargo({q,answer,crossed}) {
  if(q.type==='plates')return art(q.item);
  if(q.type==='blocks')return answer[0]*100+answer[1]*10+answer[2]||'';
  if(q.type==='scene')return answer[0]?art(answer[0]):answer[1]||baskets[answer[2]]?.[0];
  if(q.type==='number')return answer.join('')||(crossed?.length?art(q.item):'');
  const last=answer.at(-1);
  if(!last)return '';
  if(q.type==='collect')return q.category==='color'?'<i class="cargo-paint" style="background:'+last+'"></i>':
    q.category==='action'?art(last==='swim'?'story-animal-dog-swim':'action-dog-'+last):art(last);
  // Handwriting recognition must not reveal the printed equivalent of a tile.
  return q.type==='match'?art('puzzle'):last;
}

export function guide(lead,turn) {
  const piece=cargo(turn);
  const state=turn.phase==='solved'?'win':turn.phase==='retry'||turn.phase==='model'?'retry':'wait';
  return `<button class="lesson-friend" data-edit="cheer" aria-label="לשחק עם ${lead.name}"
    data-lead="${lead.id}" data-move="${lead.motion}" data-mood="${state}">
    <span class="lead-image">${lead.image()}</span><b>${lead.name}</b>
    <i class="lead-cargo" aria-hidden="true">${piece||art(lead.prop)}</i>
    <i class="lead-effects" aria-hidden="true">${art(lead.prop).repeat(3)}</i>
  </button>`;
}

// The child can replay a character's action at any point. The same motion
// runs on every edit, including a wrong one. Never evaluate from this hook.
export function act(root,event,motion) {
  const actor=root.querySelector('.lesson-friend');
  if(!actor)return;
  const cargo=actor.querySelector('.lead-cargo');
  if(event==='tap'){
    actor.classList.toggle('waving');
    actor.querySelector('b').textContent=actor.classList.contains('waving')?'הֵיי, אַרְיֵאל!':roster.find(l=>l.id===actor.dataset.lead).name;
  }
  if (!motion) return;
  if(event==='edit') {
    cargo.animate([{transform:'translate(-45%, -30%) scale(.65)'},{transform:'scale(1.14)'},{transform:'none'}],{duration:340});
    return;
  }
  actor.classList.remove('act','deliver','support');
  void actor.offsetWidth;
  actor.classList.add(event==='retry'?'support':event==='win'?'deliver':'act');
  if(event==='win') {
    const target=root.querySelector('.lesson-progress .passed:last-of-type') || [...root.querySelectorAll('.lesson-progress .passed')].at(-1);
    if(!target)return;
    const from=cargo.getBoundingClientRect(), to=target.getBoundingClientRect();
    const dx=to.x+to.width/2-from.x-from.width/2,dy=to.y-from.y;
    cargo.animate([{transform:'none'},{transform:`translate(${dx/2}px,${dy*.9}px) scale(1.24)`},
      {transform:`translate(${dx}px,${dy}px) scale(.4)`,opacity:0}],{duration:780,easing:'ease-in-out'});
  }
}
