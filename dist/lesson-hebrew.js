import { WORDS, CLIPS } from './content.js';
import { hasArt } from './art.js';
import { pick, distractors } from './lesson-engine.js';

const letters=[...'אבגדהוזחטיכלמנסעפצקרשת'];
const nouns=WORDS.filter(w=>hasArt(w.id) && CLIPS['he-'+w.id] && /^[א-ת]{3,7}$/.test(w.he));

function spelling(level) {
  const word=pick(nouns.filter(w=>w.he.length<=4+level));
  const goal=Array.from(word.he);
  return {type:'spell',id:word.id, picture:word.id, voice:['he-'+word.id], required:true,
    prompt:'אֵיךְ כּוֹתְבוֹת אֶת הַמִּלָּה?', goal, solution:word.pointed,
    choices:distractors(letters,goal,Math.min(5+level,12-goal.length)),
    hint:`הַמִּלָּה מַתְחִילָה בָּאוֹת ${goal[0]}. מָה הַצְּלִיל הַבָּא?`};
}
export const hebrewBanks={spell:{max:3,make:spelling}};
