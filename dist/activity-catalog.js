import { AVAILABLE_PICNIC_MISSIONS, DAILY_ACTIVITY, DELIVERY_MISSIONS, ENGLISH_LISTENING, LITTLE_STORIES } from './activities.js';
import { GUIDE_ITEMS, GUIDE_EXTRAS } from './guide-content.js';
import { READING_LEVELS } from './reading.js?v=2.7.0-science';
import { STORIES } from './journey-content.js';
import { MATCH_LEVELS } from './english-picture-match.js';
import { NUMBER_PATHS, numberClip } from './number-workshop.js?v=2.3.0-numbers';
import { NUMBER_WRITING_TITLE } from './number-writing.js?v=2.3.3-dictation';
import { NUMBER_DICTATION_TITLE } from './number-dictation.js?v=2.3.3-dictation';
import { FRUIT_CUTTING_TITLE } from './fruit-cutting.js?v=2.5.0-play';
import { TRIAL_AREAS } from './trial-path.js';
import { trialRecording } from './trial-voice.js';
import { hebrewText } from './hebrew-display.js';
import { detectivePlay } from './detective-play.js';
import { bridgePlay } from './bridge-play.js';
import { verbPlay } from './verb-play.js';
import { trainGames } from './train-play.js';
import { flightPlay } from './flight-play.js';
import { builderPlay } from './builder-play.js';
import { netaPlay, basketPlay } from './river-adventures.js';
import { postcardPlay } from './postcard-play.js';

// Only public, playable destinations belong here. No family, profile, parent,
// reset or restore actions. An activity ID is independent of its saved-round key.
const topics = [...GUIDE_ITEMS, ...GUIDE_EXTRAS];
const topic = id => topics.find(item => item.id === id);
export const GROUPS = ['hebrew', 'english', 'math', 'letters', 'stories', 'my-journey',
  'workshop', 'characters', 'trial', 'collection'].map(topic);

function entry(id, group, route, icon, intro, he, en, sticker = true, keywords = '') {
  return { id, group, route, icon, intro, he, en, sticker, keywords };
}
function lab(game, group, intro, detail, en) {
  return entry(game.id, group, { action: 'play-lab', kind: game.id }, game.icon, intro, [game.title, detail], en);
}
function journey(mode, level, challenge = false) {
  return { action: 'journey-start', mode, level, ...(challenge ? { challenge } : {}) };
}

const readingEnglish = {
  short: ['First words', 'Read a short Hebrew word and find its picture.'],
  familiar: ['Familiar words', 'Read names of everyday things.'],
  long: ['Longer words', 'Read about fruit, animals and new objects.'],
  challenge: ['Word challenge', 'Try longer words with several syllables.'],
  explorers: ['Explorer words', 'Find rescue vehicles, animals and playground equipment.'],
  colors: ['Colors', 'Match an object and its color.'],
  quantities: ['How many?', 'Read number words and choose a group.'],
  positions: ['Where are they?', 'Look for above, below, inside and next to.'],
  actions: ['What are they doing?', 'Read action words for running, jumping and flying.'],
  captions: ['Picture to sentence', 'Find a sentence that describes the picture.'],
  all: ['Mixed review', 'Revisit words from across the garden.'],
};
const reading = Object.entries(READING_LEVELS).map(([level, stage]) => level === LITTLE_STORIES.route.level
  ? LITTLE_STORIES : entry('reading-' + level, 'hebrew', { action: 'reading-level', level }, stage.art || 'flower',
    stage.clip, [level === 'captions' ? 'מִתְּמוּנָה לְמִשְׁפָּט' : stage.name, stage.description], readingEnglish[level]));

const workshop = [
  ['חֲלָקִים קְטַנִּים וּמִלִּים מֻכָּרוֹת', 'Build familiar words from small parts.'],
  ['מִלִּים אֲרֻכּוֹת יוֹתֵר', 'Put together longer words.'],
  ['עוֹד אוֹתִיּוֹת וְצֵרוּפִים', 'Fill gaps with letters and letter combinations.'],
  ['אֶתְגָּר לְבִנְיַן מִלִּים', 'Solve more challenging word puzzles.'],
].map(([he, en], i) => entry('workshop-' + (i + 1), 'workshop', journey('workshop', String(i + 1)),
  'pencil', 'journey-workshop-intro', ['שָׁלָב ' + (i + 1), he], ['Stage ' + (i + 1), en]));

const storyEnglish = {
  picnic: ['Tofi’s picnic', 'Pack a picnic and count with friends.'],
  'lost-ball': ['Luli’s lost ball', 'Follow color clues to find the ball.'],
  garden: ['Luli’s little garden', 'Count flowers and make room to play.'],
  'shared-book': ['A book for friends', 'Read together and count cookies.'],
  'toy-workshop': ['Tofi tidies up', 'Sort toys and organize cars.'],
  'fruit-stand': ['Bobi’s fruit stand', 'Pick fruit and count oranges.'],
  'after-rain': ['After the rain', 'Watch for sunshine and count snails.'],
  'little-party': ['A little party', 'Plan a party with balloons and music.'],
  'grandma-letter': ['A picture for Grandma', 'Draw with Luli and deliver a surprise.'],
  'garden-concert': ['Garden concert', 'Set the stage with Bobi and meet the guests.'],
  'treasure-map': ['Tofi’s treasure map', 'Follow the clues to discover what is in the box.'],
};
const stories = [...STORIES].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)).map(story =>
  entry('story-' + story.id, 'stories', journey('stories', story.id), story.icon || 'house',
    'journey-story-' + story.id + '-0', [story.title, story.description], storyEnglish[story.id]));

const matching = [false, true].flatMap(challenge => Object.entries(MATCH_LEVELS).map(([level, path]) => {
  const pictures = level === 'word-pictures';
  return entry('english-' + level + (challenge ? '-challenge' : ''), 'english', journey('english', level, challenge),
    path.icon, pictures ? 'picture-en-choose-picture' : 'picture-en-choose-words',
    [(challenge ? 'אֶתְגָּר · ' : '') + path.title, path.description],
    [(challenge ? 'Challenge · ' : '') + (pictures ? 'English to picture' : 'Picture to English'),
      pictures ? 'Listen and read, then choose a picture.' : 'Find the words that match the picture.']);
}));
const english = [
  ENGLISH_LISTENING,
  entry('english-classic', 'english', { action: 'mission-direct', mission: 'english' }, 'star', 'intro-english',
    ['מִלִּים, צְבָעִים וּמִסְפָּרִים', 'מַקְשִׁיבוֹת לְמִלִּים מֵהַמִּשְׂחָק הַמֻּכָּר.'], ['Words, colors and numbers', 'Listen for familiar English words.']),
  lab(verbPlay, 'english', 'movement-listen', 'שומעות מילה באנגלית ובוחרות מה החיה עושה.', ['English in motion', 'Listen for a verb and make an animal act it out.']),
  ...matching,
  entry('english-pairs', 'english', journey('english','pairs'), 'ball', 'journey-english-two', ['צֶבַע וְכַדּוּר', 'מַכִּירוֹת אֶת הַכַּדּוּר וּמְחַבְּרוֹת לוֹ צֶבַע.'], ['Color and ball', 'Listen for a ball and its color.']),
  entry('english-cars', 'english', journey('english','cars'), 'car', 'journey-english-two', ['צֶבַע וּמְכוֹנִית', 'מַכִּירוֹת אֶת הַמְּכוֹנִית וּמְחַבְּרוֹת לָהּ צֶבַע.'], ['Color and car', 'Find the car of the right color.']),
  entry('english-sounds', 'english', journey('sounds','sounds'), 'bird', 'journey-phonics-intro', ['מְגַלּוֹת צְלִילִים', 'אוֹת גְּדוֹלָה, אוֹת קְטַנָּה וְצָלִיל בִּתְחִלַּת מִלָּה.'], ['First sounds', 'Match letters to the first sound in a word.']),
  entry('english-blend', 'english', journey('sounds','blend'), 'fish', 'journey-phonics-intro', ['מְחַבְּרוֹת צְלִילִים', 'קוֹרְאוֹת מִלִּים קְצָרוֹת מִצְּלִילִים מֻכָּרִים.'], ['Blending sounds', 'Blend familiar sounds to read short words.']),
];

const numberDetails = {
  count: ['סוֹפְרוֹת וּבוֹחֲרוֹת מִסְפָּר.', 'Counting', 'Count objects and choose a number.', 'ספירה'],
  add: ['מְחַבְּרוֹת שְׁתֵּי קְבוּצוֹת.', 'Addition', 'Add two groups together.', 'חיבור'],
  left: ['מוֹצְאוֹת כַּמָּה נִשְׁאֲרוּ בַּסַּל.', 'Subtraction', 'Find how many are left in the basket.', 'חיסור'],
  tens: ['סוֹפְרוֹת מוֹטוֹת וְקֻבִּיּוֹת.', 'Tens and ones', 'Count rods of ten and single blocks.', 'עשרות'],
};
const numbers = Object.entries(NUMBER_PATHS).map(([path, { title, icon }]) => {
  const [detail, name, en, words] = numberDetails[path];
  return entry('numbers-' + path, 'math', { action: 'number-start', path }, icon, numberClip(path === 'tens' ? 'ten' : path),
    [title, detail], [name, en], true, words);
});
const math = [
  ...numbers,
  lab(bridgePlay, 'math', 'bridge-goal', 'בּוֹנוֹת גֶּשֶׁר בָּאֹרֶךְ הַמַּתְאִים.', ['Rubble’s bridge', 'Build a bridge of the right length.']),
  entry('fruit', 'math', { action: 'fruit-cutting' }, 'apple', numberClip('fruit-intro'), [FRUIT_CUTTING_TITLE, 'מְחַלְּקוֹת פֵּרוֹת לַחֲצָאִים.'], ['Fruit halves', 'Cut whole fruit into halves.'], false, 'פירות'),
  entry('number-writing', 'math', { action: 'number-write' }, 'pencil', numberClip('write-intro'), [NUMBER_WRITING_TITLE, 'עוֹבְרוֹת עַל הַקַּו מִ־0 עַד 100.'], ['Write numbers', 'Trace numbers from 0 to 100.'], false),
  entry('number-dictation', 'math', { action: 'number-dictation' }, 'pencil', numberClip('dictation-intro'), [NUMBER_DICTATION_TITLE, 'כּוֹתְבוֹת מִסְפָּר לְפִי שְׁמִיעָה.'], ['Number dictation', 'Hear a number in Hebrew and write it.'], false, 'הכתבה'),
];

const letters = ['hebrew', 'english'].flatMap(language => {
  const he = language === 'hebrew';
  const subject = he ? 'עִבְרִית' : 'אַנְגְּלִית';
  const name = he ? 'Hebrew' : 'English';
  const form = he ? 'דְּפוּס וּכְתַב יָד' : 'אוֹת גְּדוֹלָה וְאוֹת קְטַנָּה';
  const detail = he ? 'Match print with handwriting.' : 'Match capitals with lowercase letters.';
  return [
    entry(language + '-letters', 'letters', { action: 'letter-practice', language }, 'letters', 'letters-recognition',
      ['מְזַהוֹת אוֹתִיּוֹת · ' + subject, form], [name + ' letters', detail]),
    entry(language + '-words', 'letters', { action: 'word-form-start', language }, 'book', 'word-form-' + language,
      ['מַתְאִימוֹת מִלִּים · ' + subject, form], [name + ' word pairs', detail]),
    ...['main', 'alternate'].map((type, i) => entry(language + '-write-' + type, 'letters', { action: 'letter-form', language, form: type },
      'pencil', 'letters-writing-forms-' + language,
      ['כְּתִיבָה · ' + (he ? ['דְּפוּס', 'כְּתַב יָד'] : ['אוֹתִיּוֹת גְּדוֹלוֹת', 'אוֹתִיּוֹת קְטַנּוֹת'])[i], 'מְתַרְגְּלוֹת אוֹתִיּוֹת וּמִלִּים · ' + subject],
      [(he ? ['Hebrew print', 'Hebrew handwriting'] : ['English capitals', 'English lowercase'])[i], 'Trace or write letters and words.'], false, 'כתיבה')),
  ];
});

const chapterLabels = {
  reading: ['Set the picnic table', 'Read a clue and move the item into place.'],
  addition: ['Prepare a snack', 'Add two groups on the blanket.'],
  aboard: ['All aboard', 'Listen for the animal joining Bobi’s boat.'],
  cargo: ['Pack the basket', 'Listen for an item to put in the basket.'],
  route: ['Delivery route', 'Find the animal waiting for a parcel.'],
};
function chapter(id, missions, keywords) {
  return Object.entries(missions).map(([path, m]) => entry(id + '-' + path, 'my-journey',
    { action: id + '-start', path }, m.icon, m.prompt || (path === 'addition' ? 'picnic-add-move' : 'picnic-welcome'),
    [m.title, m.description], chapterLabels[path], true, keywords));
}
const trials = {
  floating: ['Float or sink?', 'Predict which objects will float.'],
  liquids: ['Water, oil and soap', 'Mix liquids and watch what changes.'],
  pepper: ['Pepper and soap', 'Watch pepper move across water.'],
  melting: ['Melting ice', 'See how ice turns into water.'],
  shadow: ['Light and shadow', 'Make shadows larger or smaller.'],
  'boat-shape': ['From ball to boat', 'Try different shapes in water.'],
  'boat-load': ['Load the boat', 'Test how much cargo a boat can hold.'],
  'boat-delivery': ['Boat delivery', 'Pick a boat for the cargo.'],
  visit: ['Bobi’s visit', 'Put the scenes of a visit in order.'],
  concert: ['Tofi’s concert', 'Help put on a concert.'],
  studio: ['My puppet show', 'Create a show of your own.'],
  'number-missing': ['How many are missing?', 'Find the missing amount.'],
  'number-groups': ['Choose a tray', 'Match groups to quantities.'],
  'number-giving': ['Apples for Luli', 'Give Luli the right number of apples.'],
  'number-ten': ['Ten blocks', 'Turn a group of ten cubes into a rod.'],
};
const trialActivities = TRIAL_AREAS.flatMap(area => area.games.map(game =>
  entry('trial-' + game.id, 'trial', { action: 'trial', area: area.id, game: game.id }, game.icon,
    trialRecording(game.title), [game.title, area.title], trials[game.id], false, area.id === 'boatyard' ? 'boats סירות' : area.id)));

const activities = [
  ...reading,
  lab(detectivePlay, 'hebrew', 'detective-start', 'מתקנות פרט בציור של סטיץ׳ לפי המשפט.', ['Story detective', 'Read a sentence and fix a detail in Stitch’s picture.']),
  ...english, ...math, ...letters,
  lab(postcardPlay, 'letters', 'post-recipient', 'כּוֹתְבוֹת וּמְקַשְּׁטוֹת גְּלוּיָה לְחָבֵר.', ['Ariel’s post office', 'Write and decorate a postcard for a friend.']),
  ...stories,
  DAILY_ACTIVITY,
  lab(flightPlay, 'my-journey', 'he-airplane', 'טָסוֹת עִם גֶ׳ט וְדִיזִי, אוֹרְזוֹת כּוֹכָבִים וְשׁוֹלְחוֹת מַתָּנָה בְּמִצְנָח.', ['Super Wings', 'Fly with Jett and Dizzy, pack stars, follow a route and deliver a gift by parachute. Tap to play with Donnie, Jerome, Mira and the Super Pets.']),
  lab(builderPlay, 'my-journey', 'he-house', 'בּוֹנוֹת מְלוּנָה לְלוּלִי עִם בּוֹב. לוֹחֲצוֹת עַל הַמְּכוֹנוֹת וְשׁוֹמְעוֹת צְבָעִים בְּאַנְגְּלִית.', ['Bob the Builder', 'Build a doghouse for Luli. Tap a machine to play with Bob’s crew and hear colors in English.']),
  lab(netaPlay, 'my-journey', 'he-hammer', 'בּוֹנוֹת גֶּשֶׁר עִם נֶטַע הַבּוֹנָה. סוֹפְרוֹת וּמְגַלּוֹת מִלִּים בִּשְׁתֵּי שָׂפוֹת.', ['Neta’s bridge', 'Build with Neta the beaver. Count planks, hear English and complete a Hebrew sign.']),
  lab(basketPlay, 'my-journey', 'en-rabbit', 'עוֹקְבוֹת אַחַר רְמָזִים וּמוֹצְאוֹת אֶת סַל הַפִּיקְנִיק.', ['The missing picnic basket', 'Follow clues, collect carrots and crack the basket’s secret code.']),
  lab(trainGames['train-animals'], 'my-journey', 'listen-pick-animal', 'רַכֶּבֶת הַכּוֹכָבִים. מַקְשִׁיבוֹת לִשְׁמוֹת הַחַיּוֹת בְּאַנְגְּלִית וּמַעֲלוֹת אוֹתָן לְפִי הַסֵּדֶר.', ['Star Train · Animals', 'Listen for one passenger, then board two animals in order.']),
  lab(trainGames['train-lights'], 'my-journey', 'number-workshop-count-hint', 'רַכֶּבֶת הַכּוֹכָבִים. מַדְלִיקוֹת וּמְכַבּוֹת אוֹרוֹת כְּדֵי לְהַגִּיעַ לַמִּסְפָּר.', ['Star Train · Lights', 'Switch lights on and off to make a total across two carriages.']),
  lab(trainGames['train-signs'], 'my-journey', 'he-train', 'רַכֶּבֶת הַכּוֹכָבִים. מְחַבְּרוֹת אוֹתִיּוֹת לְמִלִּים בְּעִבְרִית וְיוֹצְרוֹת שְׁלָטִים לָרַכֶּבֶת.', ['Star Train · Signs', 'Listen to a Hebrew word and put its letters on a railway sign.']),
  ...chapter('picnic', AVAILABLE_PICNIC_MISSIONS, 'picnic פיקניק'),
  ...chapter('delivery', DELIVERY_MISSIONS, 'delivery boat bobi משלוח בובי סירה'),
  ...workshop,
  entry('character-names', 'characters', { action: 'mission', mission: 'characters' }, 'paw', 'characters-intro',
    ['קוֹרְאוֹת שֵׁמוֹת', 'בּוֹחֲרוֹת חֲבֵרִים וּמַתְאִימוֹת שֵׁם לִתְמוּנָה.'], ['Match character names', 'Choose friends, then match pictures and Hebrew names.'], true, 'paw patrol rubble מפרץ ההרפתקאות ראבל'),
  ...['pikachu', 'stitch'].map(id => ({ ...topic(id), group: 'characters', route: { action: id }, intro: null, sticker: false })),
  ...trialActivities,
  entry('album', 'collection', { action: 'album' }, 'star', 'stickers', ['הָאַלְבּוֹם שֶׁלִּי', 'נוֹגְעוֹת בְּמַדְבֵּקָה וְאוֹסְפוֹת אוֹצָרוֹת.'], ['Sticker album', 'Tap an earned sticker and collect three treasures.'], false, 'מדבקות'),
  entry('sticker-studio', 'collection', { action: 'studio' }, 'rainbow', 'stickers',
    ['סְטוּדְיוֹ הַמַּדְבֵּקוֹת', 'מְסַדְּרוֹת מַדְבֵּקוֹת עַל הַבָּמָה וּמַתְחִילוֹת בְּהוֹפָעָה.'],
    ['Sticker studio', 'Arrange stickers on a stage and start a show.'], false),
  entry('park', 'collection', { action: 'park' }, 'flower', 'journey-park-intro', ['הַפָּארְק שֶׁלִּי', 'בּוֹחֲרוֹת קִשּׁוּטִים וּמְסַדְּרוֹת אֶת הַגִּנָּה.'], ['Puppy park', 'Pick decorations and arrange the garden.'], false),
];

export const CATALOG = Object.freeze(Object.fromEntries(activities.map(item => [item.id, item])));
export const inGroup = id => activities.filter(item => item.group === id);
export const readingActivity = level => reading.find(item => item.route.level === level);

export function linkedActivity(hash) {
  const id = /^#play\/([a-z0-9-]+)$/.exec(hash)?.[1];
  return id && Object.hasOwn(CATALOG, id) ? CATALOG[id] : null;
}

function normalize(value) {
  return value.normalize('NFD').toLowerCase().replace(/[\p{M}״׳'"’]/gu, '').replace(/[-·]/g, ' ').trim();
}

// Search pointed text, its ordinary spelling and both languages at once.
// Keep the query in this dialog only, never in a family link or a saved round.
const groupAliases = {
  hebrew: 'קריאה עברית reading', english: 'אנגלית listening', math: 'חשבון מתמטיקה maths',
  letters: 'אותיות alphabet', stories: 'סיפורים סיפור story', workshop: 'בניית מילים',
  trial: 'ניסוי ניסויים ניסיון', collection: 'מדבקות', 'my-journey': 'המסע שלי',
};
const index = new Map(activities.map(item => {
  const group = topic(item.group);
  const content = [...item.he, ...item.en, group.he[0], group.en[0], item.group, groupAliases[item.group], item.keywords].join(' ');
  return [item, normalize(content + ' ' + hebrewText(content, false))];
}));
export function findActivities({ query = '', group, reward = 'all' } = {}) {
  const words = normalize(query).split(/\s+/);
  return activities.filter(item => (!group || item.group === group) && (reward === 'all' || item.sticker === (reward === 'sticker'))
    && words.every(word => index.get(item).includes(word)));
}
