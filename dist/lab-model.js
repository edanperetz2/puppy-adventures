import { waterTrial } from './boatyard.js';

// Each visit is a scratch experiment. Nothing here is a seventh step or a saved answer.
export const specimens = {
  cork: { label:'פְּקָק', floats:true, clip:'science-cork-floats' },
  rock: { label:'אֶבֶן', floats:false, clip:'science-rock-sinks' },
  wood: { label:'עֵץ', floats:true, clip:'science-wood-floats' },
  key: { label:'מַפְתֵּחַ', floats:false, clip:'he-key' },
  duck: { label:'בַּרְוָז', floats:true, clip:'he-duck' },
};
export const band = ['drum','guitar','flute','trumpet'];
export const actors = ['duck','cat','rabbit'];
export const friends = ['bobi','luli','tofi'];
export const boats = ['narrow','wide','roomy'];

export function newLab(id, answers = []) {
  switch (id) {
    case 'floating': return { items:[], last:null };
    case 'liquids': return { soap:answers[2] || 'b', stirred:false };
    case 'pepper': return { tool:'water', touch:null, scattered:false };
    case 'melting': return { time:0 };
    case 'shadow': return { actor:answers[4] || 'duck', light:true, distance:40 };
    case 'boat-shape': return { hull:'ball', count:0, wet:false };
    case 'boat-load': return { hull:'narrow', count:0, wet:true };
    case 'boat-delivery': return { hull:'narrow', count:3, wet:false, sent:false };
    case 'visit': return { holder:'bobi', passes:0, previous:null };
    case 'concert': return { guest:answers[3] || 'rabbit', score:[], playing:-1 };
    default: return null;
  }
}

export const boatResult = state => state.wet ? waterTrial(state.hull, Array(state.count).fill(5)).result : 'dry';

// Equal starting cubes, shown at successive moments, not measured elapsed seconds.
export function iceSize(time, warm) {
  return Math.max(0, 1 - time / (warm ? 4 : 8));
}

// A point lamp at x=0 projects onto the screen at x=100. Hold the figure
// between 30% and 90% of that distance. The projected height scales as 1/x.
export function projection(distance) {
  const fraction = (30 + distance * .6) / 100;
  return { fraction, scale: 1 / fraction };
}

export function dropPoint(x, y) {
  const dx = x - 50, dy = y - 50;
  const factor = Math.min(1, 37 / (Math.hypot(dx,dy) || 1));
  return { x:50 + dx * factor, y:50 + dy * factor };
}

function changeBoat(id, state, action, value) {
  const { hull, count, wet, sent } = state;
  const flooded = boatResult(state) === 'flooded';
  if (sent) {
    if (action === 'next-cargo') return { ...newLab(id), count: count === 3 ? 6 : count === 6 ? 2 : 3 };
    return state;
  }
  if (action === 'lift' && wet) return { ...state, wet:false };
  if (flooded) return state;
  if (action === 'launch' && !wet) return { ...state, wet:true };
  if (action === 'hull' && (boats.includes(value) || (value === 'ball' && id === 'boat-shape'))) {
    return { ...state, hull:value, wet:false };
  }
  if (id === 'boat-load' && action === 'load' && (value === 1 || value === -1)) {
    const total = count + value;
    if (total >= 0 && total <= 9) return { ...state, count:total };
  }
  if (id === 'boat-delivery' && action === 'sail' && boatResult(state) === 'float') return { ...state, sent:true };
  return state;
}

// Unavailable controls and stale events leave the current experiment alone.
export function labMove(id, state, action, value) {
  const { items, holder, passes, score } = state;
  switch (id) {
    case 'floating':
      if (action === 'sample' && Object.hasOwn(specimens,value)) {
        const remove = items.includes(value);
        return { items:remove ? items.filter(v => v !== value) : [...items,value], last:remove ? null : value };
      }
      break;
    case 'liquids':
      if (action === 'soap' && ['a','b'].includes(value)) return { soap:state.soap === value ? null : value, stirred:false };
      if (action === 'stir') return { ...state, stirred:true };
      break;
    case 'pepper':
      if (action === 'tool' && ['water','soap'].includes(value)) return { ...state, tool:value, touch:null, scattered:false };
      if (action === 'drop' && !state.scattered && Number.isFinite(value?.x) && Number.isFinite(value?.y)) {
        return { ...state, touch:dropPoint(value.x, value.y), scattered:state.tool === 'soap' };
      }
      if (action === 'fresh') return { ...state, touch:null, scattered:false };
      break;
    case 'melting':
      if (action === 'time' && Number.isInteger(value) && value >= 0 && value <= 8) return { time:value };
      break;
    case 'shadow':
      if (action === 'distance' && Number.isInteger(value) && value >= 0 && value <= 100) return { ...state, distance:value };
      if (action === 'lamp') return { ...state, light:!state.light };
      if (action === 'actor' && actors.includes(value)) return { ...state, actor:value };
      break;
    case 'boat-shape': case 'boat-load': case 'boat-delivery':
      return changeBoat(id,state,action,value);
    case 'visit':
      if (action === 'pass' && value !== holder && friends.includes(value)) {
        return { previous:holder, holder:value, passes:passes+1 };
      }
      break;
    case 'concert':
      if (action === 'stop') return { ...state, playing:-1 };
      if (action === 'beat' && state.playing >= 0) {
        return { ...state, playing:state.playing + 1 === score.length ? -1 : state.playing + 1 };
      }
      if (state.playing >= 0) break;
      if (action === 'guest' && ['duck','rabbit'].includes(value)) return { ...state, guest:value };
      if (action === 'note' && band.includes(value) && score.length < 6) return { ...state, score:[...score,value] };
      if (action === 'undo' && score.length) return { ...state, score:score.slice(0,-1) };
      if (action === 'play' && score.length) return { ...state, playing:0 };
      break;
  }
  return state;
}
