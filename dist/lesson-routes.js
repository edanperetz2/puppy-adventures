// Stable public addresses. Only translate known activity hashes, never invitation parameters.
export const subjects = {
  hebrew: {title:'עברית', items:['read','spell','hand']},
  english: {title:'אנגלית', items:['listen','case','decode','hear']},
  math: {title:'חשבון', items:['add','subtract','place','story']}
};
export const lessons = {
  read:['קריאה','סִפּוּר בִּתְמוּנָה','book'], spell:['איות','בּוֹנוֹת מִלָּה','cat'],
  hand:['דפוס וכתב יד','מְחַבְּרוֹת זוּגוֹת','pencil'],
  listen:['הבנת הנשמע','מַקְשִׁיבוֹת וּמוֹצְאוֹת','house'], case:['אותיות גדולות וקטנות','זוּגוֹת בְּאַנְגְּלִית','Aa'],
  decode:['קריאת מילים','מִלִּים קְצָרוֹת','dog'], hear:['מספרים באנגלית','אֵיזֶה מִסְפָּר שָׁמַעְתְּ?','12'],
  add:['חיבור','כַּמָּה בְּיַחַד?','+'], subtract:['חיסור','כַּמָּה נִשְׁאָרוּ?','−'],
  place:['עשרות ויחידות','סוֹפְרוֹת מוֹטוֹת וְכוֹכָבִים','100'], story:['בעיות מילוליות','חֶשְׁבּוֹן בְּסִפּוּר','apple']
};
export const subjectOf = key => Object.keys(subjects).find(s=>subjects[s].items.includes(key));
const legacy = {
  read:'reading-long reading-challenge reading-explorers reading-colors reading-quantities reading-positions reading-actions little-stories reading-captions reading-all detective',
  spell:'workshop-1 workshop-2 workshop-3 workshop-4 train-signs',
  hand:'hebrew-words',
  listen:'english-listening english-classic verbs english-pairs english-cars delivery-aboard delivery-cargo delivery-route train-animals',
  case:'english-words',
  decode:'english-word-pictures english-picture-words english-word-pictures-challenge english-picture-words-challenge english-blend english-sounds',
  add:'numbers-add train-lights bridge picnic-addition',
  subtract:'numbers-left', place:'numbers-tens',
  math:'numbers-count number-dictation number-writing fruit',
  hebrew:'reading-short reading-familiar hebrew-letters hebrew-write-main hebrew-write-alternate postcard picnic-reading story-grandma-letter story-garden-concert story-treasure-map story-picnic story-lost-ball story-garden story-shared-book story-toy-workshop story-fruit-stand story-after-rain story-little-party',
  english:'english-letters english-write-main english-write-alternate',
  album:'album sticker-studio park',
  home:'daily flight bob neta basket character-names pikachu stitch trial-floating trial-liquids trial-pepper trial-melting trial-shadow trial-boat-shape trial-boat-load trial-boat-delivery trial-visit trial-concert trial-studio trial-number-missing trial-number-groups trial-number-giving trial-number-ten'
};
export const redirects = Object.fromEntries(Object.entries(legacy).flatMap(([target,ids])=>ids.split(' ').map(id=>[id,target])));
export function destination(hash) {
  const old = /^#play\/([a-z0-9-]+)$/.exec(hash)?.[1];
  if (old && Object.hasOwn(redirects,old)) return redirects[old];
  const key = /^#learn\/([a-z]+)$/.exec(hash)?.[1];
  return key && (Object.hasOwn(subjects,key) || subjectOf(key)) ? key : 'home';
}
export function address(key) {
  return key==='home' ? '' : key==='album' ? '#play/album' : '#learn/'+key;
}
