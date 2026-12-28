import { bobFigure } from './builder-art.js';
import { machine, wendyFigure } from './crew-art.js';
import { crewDialog, showCrew } from './crew-dialog.js';
export { closeCrew } from './crew-dialog.js';
import { uiIcon } from './art.js';

// The helper belongs to the question, even while the next piece of the house
// is being installed. No extra state needs to go in the saved round.
export const crew = [
  { id:'scoop', name:'Scoop', color:'yellow', action:'מֵרִים אֶת הַכַּף' },
  { id:'muck', name:'Muck', color:'red', action:'פּוֹרֵק קְרָשִׁים' },
  { id:'lofty', name:'Lofty', color:'blue', action:'מֵרִים אֶת הַוָּו' },
  { id:'roley', name:'Roley', color:'green', action:'מְיַשֵּׁר אֶת הַשְּׁבִיל' },
  { id:'dizzy', name:'Dizzy', color:'orange', action:'מְסוֹבֶבֶת אֶת הַתֹּף' },
  { id:'scrambler', name:'Scrambler', color:'blue', action:'נוֹסֵעַ לַמְּלוּנָה' },
];

export function crewButton(index) {
  const {id,name}=crew[index];
  return `<button type="button" class="crew-call" data-action="builder-crew" data-machine="${id}"
    aria-label="לְשַׂחֵק עִם ${name} וְהַצֶּוֶת שֶׁל בּוֹב" aria-haspopup="dialog">
    ${machine(id,'job')}<span dir="rtl">הַצֶּוֶת ${uiIcon('arrow')}</span>
  </button>`;
}

// Bob is also on the work site underneath the dialog.
const foreman=bobFigure.replaceAll('id="bob-', 'id="crew-bob-').replaceAll('url(#bob-', 'url(#crew-bob-');

const workshop={
  crew,machine,scenery:foreman+wendyFigure,title:'הַצֶּוֶת שֶׁל בּוֹב',
  choose:'בַּחֲרִי מְכוֹנָה',back:'חֲזָרָה לַבְּנִיָּה',
};
export const crewView=()=>crewDialog(workshop);
export const openCrew=(opener,nikud,narrator)=>showCrew(opener,nikud,narrator,workshop);
