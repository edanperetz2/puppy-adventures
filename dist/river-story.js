import { shuffle } from './answer-order.js';

// The sequence is fixed so it tells a story. Positions, quantities and the
// lock combination belong to a single playthrough, including after a reload.
export const riverStories = {
  neta: [
    { domain:'hebrew', label:'כלי עבודה', prompt:'נֶטַע צְרִיכָה כְּלִי לִבְנִיַּת הַגֶּשֶׁר.',
      choices:['hammer','ladder','saw'], cue:['he-hammer'], clue:'פַּטִּישׁ',
      hint:'חַפְּשִׂי אֶת הַכְּלִי שֶׁנֶּטַע מַחֲזִיקָה.', win:'מָצָאתְ אֶת הַפַּטִּישׁ שֶׁל נֶטַע!' },
    { domain:'english', label:'truck', prompt:'מִי תָּבִיא אֶת הַקְּרָשִׁים?',
      choices:['truck','tractor','boat'], cue:['picture-en-choose-picture','picture-en-truck'], clue:'truck',
      hint:'לַמַּשָּׂאִית יֵשׁ אַרְגָּז גָּדוֹל מֵאָחוֹר.', win:'הַמַּשָּׂאִית הֵבִיאָה קְרָשִׁים!' },
    { domain:'math', label:'ספירת קרשים', action:'count', prompt:'הַנִּיחִי קְרָשִׁים עַל הַנַּחַל.',
      hint:'כָּל נְגִיעָה מוֹסִיפָה אוֹ מְסִירָה קֶרֶשׁ.', win:'כָּל הַקְּרָשִׁים בַּמָּקוֹם!' },
    { domain:'math', label:'דגם הדגלים', action:'pattern', prompt:'אֵיזֶה דֶּגֶל יַשְׁלִים אֶת הַדֶּגֶם?',
      choices:['star','heart','flower'], hint:'הַזּוּג הָרִאשׁוֹן חוֹזֵר שׁוּב וָשׁוּב.', win:'שַׁרְשֶׁרֶת הַדְּגָלִים מוּכָנָה!' },
    { domain:'letters', label:'האות ש בגשר', action:'letter', prompt:'אֵיזוֹ אוֹת חֲסֵרָה בַּשֶּׁלֶט?',
      choices:['ש','מ','ז'], clue:'גֶּ_ר', cue:['he-bridge'], hint:'גֶּשֶׁר. אֵיזוֹ אוֹת בָּאֶמְצַע?', win:'גֶּשֶׁר! הַשֶּׁלֶט מוּכָן.' },
    { domain:'math', label:'סדר המספרים', action:'bolts', prompt:'הַדְּקִי אֶת הַבְּרָגִים לְפִי הַסֵּדֶר.',
      choices:['1','2','3'], cue:['number-1','number-2','number-3'], hint:'מַתְחִילוֹת בְּ־1 וְסוֹפְרוֹת עַד 3.', win:'הַגֶּשֶׁר חָזָק! הָאַרְנָב עָבַר!' },
  ],
  basket: [
    { domain:'english', label:'rabbit', prompt:'סַל הַפִּיקְנִיק נֶעֱלַם! מִי רָאָה אוֹתוֹ?',
      choices:['rabbit','dog','cat'], clue:'rabbit', cue:['listen-pick-animal','en-rabbit'],
      hint:'לְמִי יֵשׁ אָזְנַיִם אֲרֻכּוֹת?', win:'לָאַרְנָב יֵשׁ רֶמֶז בִּשְׁבִילֵךְ!' },
    { domain:'hebrew', label:'קריאת רמז', prompt:'קִרְאִי אֶת הָרֶמֶז. אֵיפֹה נְחַפֵּשׂ?',
      choices:['tree','rock','flower'], clue:'עֵץ', cue:['he-tree'],
      hint:'יֵשׁ לוֹ גֶּזַע וְעָלִים יְרֻקִּים.', win:'מָצָאתְ שְׁבִיל גְּזָרִים לְיַד הָעֵץ!' },
    { domain:'math', label:'ספירת גזרים', action:'count', prompt:'אִסְפִי גְּזָרִים לָאַרְנָב.',
      hint:'גְּעִי בְּכָל גֶּזֶר פַּעַם אַחַת.', win:'הַגְּזָרִים הוֹבִילוּ אוֹתָנוּ לַסַּל!' },
    { domain:'math', label:'דגם המנעול', action:'pattern', prompt:'מָה חָסֵר בַּקּוֹד שֶׁל הַמַּנְעוּל?',
      choices:['apple','pear','carrot'], hint:'שְׁנֵי הַצִּיּוּרִים הָרִאשׁוֹנִים חוֹזְרִים.', win:'הַמַּנְעוּל נִפְתַּח!' },
    { domain:'letters', label:'האות ל בסל', action:'letter', prompt:'אֵיזוֹ אוֹת חֲסֵרָה בְּסוֹף הַמִּלָּה?',
      choices:['ל','כ','ת'], clue:'סַ_', cue:['he-basket'], hint:'סַל. הַקְשִׁיבִי לַצְּלִיל הָאַחֲרוֹן.', win:'סַל! מָצָאנוּ אֶת סַל הַפִּיקְנִיק!' },
    { action:'treat', prompt:'מָה נַנִּיחַ עַל הַשְּׂמִיכָה?',
      choices:['apple','carrot','pear'], cue:['picnic-welcome'], win:'הַפִּיקְנִיק מוּכָן. בְּתֵאָבוֹן!' },
  ],
};

export function riverCue(step, data) {
  if (step.action === 'count') return ['number-workshop-count-hint', 'number-' + data.goal];
  if (step.action === 'pattern') return data.pair.map(i => 'he-' + step.choices[i]);
  return step.cue;
}

export function newStory(random) {
  const order = () => shuffle([0,1,2],random);
  return { order:Array.from({length:6},order), pair:order().slice(0,2), goal:3 + Math.floor(random()*3),
    picked:[], bolts:0, hint:-1, treat:null };
}

export function validStory(data, round, id) {
  const integer = (n, min, max) => Number.isInteger(n) && n>=min && n<=max;
  const distinct = (a, size, max) => Array.isArray(a) && a.length===size && new Set(a).size===size && a.every(n=>integer(n,0,max));
  const valid = Array.isArray(data?.order) && data.order.length===6 && data.order.every(a=>distinct(a,3,2))
    && distinct(data.pair,2,2) && integer(data.goal,3,5) && distinct(data.picked,data.picked?.length,4)
    && integer(data.bolts,0,3) && integer(data.hint,-1,5) && (data.treat===null || integer(data.treat,0,2));
  if (!valid || !round) return valid;
  if (data.hint>round.index || (round.index<2 && data.picked.length)) return false;
  if ((round.index>2 || (round.index===2 && round.solved)) && data.picked.length!==data.goal) return false;
  if (round.index<5) return !data.bolts && data.treat===null;
  return id==='neta' ? data.treat===null && (data.bolts===3)===round.solved
    : !data.bolts && (data.treat!==null)===round.solved;
}

export function storyAction(step, ctx, action, value) {
  if (ctx.solved) return;
  const {data, index} = ctx;
  const update = () => { ctx.save(); ctx.render(); };
  const assist = (retry=false) => {
    data.hint = index;
    ctx.help();
    update();
    ctx.say(retry ? 'try-again' : riverCue(step,data));
  };
  if (action==='hint' && step.hint) return assist();
  if (step.action==='count') {
    if (action==='place' && /^[0-4]$/.test(value)) {
      const id = Number(value);
      if (data.picked.includes(id)) data.picked = data.picked.filter(i=>i!==id);
      else data.picked.push(id);
      update();
      ctx.say('number-' + data.picked.length);
      return;
    }
    if (action!=='check') return;
    if (data.picked.length!==data.goal) return assist(true);
  } else {
    if (action!=='pick' || !/^[0-2]$/.test(value)) return;
    const id = Number(value);
    if (step.action==='bolts') {
      if (id < data.bolts) return;
      if (id !== data.bolts) return assist(true);
      if (++data.bolts < 3) {
        update();
        ctx.say('number-' + data.bolts);
        return;
      }
    } else if (step.action==='treat') data.treat = id;
    else if (id !== (step.action==='pattern' ? data.pair[0] : 0)) return assist(true);
  }
  ctx.solve();
  ctx.say(step.action==='treat' ? ['he-'+step.choices[data.treat],'picnic-finish'] : 'correct-' + (1+index%3));
}
