import { stickerDefinition } from './stickers.js';
import { stickerReactions } from './sticker-reactions.js';

// Each illustration has a way to travel and something to find. A theme
// changes the scenery, never the sticker's identity or the family album.
const toys = {
  flower:['bloom','drop'], boat:['swim','shell'], star:['twirl','moon'],
  dog:['hop','bone'], butterfly:['fly','flower'], rocket:['launch','star'],
  rainbow:['bloom','drop'], ball:['bounce','star'], cat:['hop','fish'],
  sun:['twirl','heart'], house:['bloom','heart'], heart:['bounce','heart'],
  fish:['swim','bubble'], bird:['fly','note'], rabbit:['hop','carrot'],
  horse:['hop','carrot'], bear:['hop','heart'], duck:['swim','bubble'],
  tree:['bloom','drop'], apple:['bounce','leaf'], berry:['roll','flower'],
  sea:['swim','shell'], grapes:['bounce','leaf'], watermelon:['roll','drop'],
  pineapple:['dance','note'], airplane:['fly','star'], helicopter:['fly','star'],
  snail:['glide','leaf'], guitar:['dance','note'], car:['glide','bolt'],
  bicycle:['glide','bell'], umbrella:['bloom','drop'], tractor:['glide','carrot'],
  bulldozer:['glide','bolt'], dinosaur:['hop','leaf'], chocolate:['bounce','heart'],
  trumpet:['dance','note'], clock:['twirl','moon'], firetruck:['glide','drop'],
  ambulance:['glide','heart'], bus:['glide','star'], backhoe:['glide','bolt'],
  hedgehog:['roll','leaf'], hen:['hop','flower'], ladybug:['fly','flower'],
  toys:['dance','heart'], slide:['glide','star'], swing:['bounce','star'],
  backpack:['hop','star'], telescope:['twirl','moon'],
};

// Each target has a visual label and an explicit phrase in both spelling modes.
const targets = {
  bone:['עֶצֶם','הָעֲצָמוֹת','עצם','העצמות'],
  heart:['לֵב','הַלְּבָבוֹת','לב','הלבבות'],
  star:['כּוֹכָב','הַכּוֹכָבִים','כוכב','הכוכבים'],
  moon:['יָרֵחַ','הַיְּרֵחִים','ירח','הירחים'],
  note:['תָּו','הַתָּוִים','תו','התווים'],
  bolt:['בָּרָק','הַבְּרָקִים','ברק','הברקים'],
  bubble:['בּוּעָה','הַבּוּעוֹת','בועה','הבועות'],
  shell:['צְדָפָה','הַצְּדָפוֹת','צדפה','הצדפות'],
  fish:['דָּג','הַדָּגִים','דג','הדגים'],
  flower:['פֶּרַח','הַפְּרָחִים','פרח','הפרחים'],
  drop:['טִפָּה','הַטִּפּוֹת','טיפה','הטיפות'],
  carrot:['גֶּזֶר','הַגְּזָרִים','גזר','הגזרים'],
  leaf:['עָלֶה','הֶעָלִים','עלה','העלים'],
  bell:['פַּעֲמוֹן','הַפַּעֲמוֹנִים','פעמון','הפעמונים'],
};

// Coordinates are fractions of the square stage. Replays move the three
// targets while keeping the middle clear for the large sticker.
const layouts = [
  [[.18,.23],[.79,.18],[.82,.73]],
  [[.16,.67],[.30,.16],[.84,.36]],
  [[.17,.28],[.79,.26],[.22,.73]],
  [[.19,.74],[.60,.15],[.84,.66]],
];
export function stickerGame(id, replay=0, nikud=true) {
  const definition = stickerDefinition(id);
  if (!definition) return null;
  const {motif, theme, index, name} = definition;
  const [travel, token] = toys[motif];
  const [item, plural] = targets[token].slice(nikud ? 0 : 2);
  const reaction = stickerReactions[motif];
  return {
    id, theme, index, name, motif, token, travel, item,
    task:(nikud ? 'אִסְפִי אֶת ' : 'אספי את ')+plural+'!',
    caption:nikud ? reaction.caption : reaction.plain,
    positions:layouts[(index + replay) % layouts.length],
  };
}

export function otherSticker(owned, current, random=Math.random) {
  const motif = stickerDefinition(current)?.motif;
  const others = owned.filter(id => id !== current && stickerDefinition(id));
  const different = others.filter(id => stickerDefinition(id).motif !== motif);
  const pool = different.length ? different : others;
  return pool[Math.floor(random()*pool.length)];
}

// Check the entire finger path, so a quick swipe on a slow phone still
// catches the items between consecutive pointer events.
export function crossedTargets(positions, from, to, radius) {
  const [x,y]=from, dx=to[0]-x, dy=to[1]-y;
  const length2=dx*dx+dy*dy;
  return positions.map(([tx,ty],index) => {
    const t=length2 ? Math.max(0,Math.min(1,((tx-x)*dx+(ty-y)*dy)/length2)) : 0;
    return {index,t,distance:Math.hypot(tx-x-t*dx,ty-y-t*dy)};
  }).filter(hit=>hit.distance<=radius).sort((a,b)=>a.t-b.t).map(hit=>hit.index);
}
