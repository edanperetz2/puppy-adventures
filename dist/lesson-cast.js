import { pup } from './art.js';
import { shuffle } from './answer-order.js';
import { bobFigure } from './builder-art.js';
import { aircraft } from './flight-art.js';
import { characterPortrait, CHARACTERS } from './characters.js';
import { SESSION_LENGTH } from './adventure.js';

const leads=[
  {id:'luli',name:'לולי',art:()=>pup('luli')},
  {id:'tofi',name:'טופי',art:()=>pup('tofi')},
  {id:'bob',name:'בוב',art:()=>bobFigure},
  {id:'neta',name:'נטע',art:()=>'<img src="./assets/neta.webp" alt="">'},
  {id:'jett',name:'ג׳ט',art:()=>aircraft('jett','lesson')},
  {id:'rubble',name:'ראבל',art:()=>characterPortrait(CHARACTERS[0])},
];
export function castRound() {return shuffle(leads).slice(0,SESSION_LENGTH);}
export function guide(lead) {
  return `<button class="lesson-friend" data-edit="cheer" aria-label="${lead.name}"><span>${lead.art()}</span><b>${lead.name}</b></button>`;
}
