import { isSticker, STICKER_COUNT } from './stickers.js';
import { unlockedPark, PARK_TYPES } from './learning.js';

// Each trio has recorded names. Finding a picture never emits a learning
// observation or changes either the park layout or the shared sticker album.
export const discoveries = {
  tree:['bird','apple','rabbit'], flower:['bee','butterfly','sun'], bench:['book','cat','balloon'],
  ball:['dog','drum','bell'], pond:['duck','frog','fish'], house:['cat','book','heart'],
  flag:['bird','kite','cloud'], slide:['rabbit','turtle','ball'], picnic:['apple','grapes','cake'],
  rainbow:['cloud','sun','butterfly'], rocket:['moon','star','cloud'], sign:['gift','heart','crown'],
};
export const postmarks = [1,3,12,27,50,75,100,125,150,175,200,
  ...Array.from({length:(STICKER_COUNT-200)/50},(_,i) => 250+i*50)];

export function parkVisit(owned, layout) {
  const album = [...new Set(owned.filter(isSticker))];
  const available = unlockedPark(album.length);
  // Favourites already built by the child lead the row, even on another device.
  const built = Object.values(layout).map(cell => cell.type).filter(type => available.includes(type));
  const order = [...new Set([...built,...PARK_TYPES])];
  const cards = postmarks.filter(n => n<=album.length).map(n => ({n,id:album[n-1]}));
  const previous = cards.at(-1)?.n || 0;
  const next = postmarks[cards.length];
  return {order,available,cards,previous,next,count:album.length};
}

export function reveal(found, type, spot) {
  if (!Object.hasOwn(discoveries,type)) return found;
  const seen = found[type] || [];
  const index = spot ?? discoveries[type].findIndex((_,i)=>!seen.includes(i));
  if (![0,1,2].includes(index) || seen.includes(index)) return found;
  return {...found,[type]:[...seen,index]};
}
