import { art } from './art.js';
import { stickerDefinition } from './stickers.js';

// A continuous landscape. Both ends of each layer meet at the same height so
// the scenery can roll past without a cut, including on repeated trips.
const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
const pine=(x,y,h)=>`<path transform="translate(${x} ${y}) scale(${h/100})" d="M-5 0V-12H-33L-15-37H-26L-8-64H-17L0-100L18-64H8L27-37H16L34-12H5V0Z"/>`;
const cabin=(x,y,c)=>`<g transform="translate(${x} ${y})">
  <path fill="${c}" d="M0 0V-21L16-34L33-21V0Z"/><path fill="#513f90" d="M-6-20L16-40L39-20H32L16-32L0-20Z"/>
  <path fill="#ffe496" d="M5-16H13V-6H5ZM20-16H27V-6H20Z"/></g>`;
const glint='<path d="M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10Z"/>';
const peaks=`<path d="M0 136L54 92Q70 78 88 93L138 123L210 50Q218 42 226 48L320 124L373 87L406 107L447 70L530 127L562 106L620 136V220H0Z" fill="var(--peak)"/>
  <path d="M174 87L210 50Q218 42 226 48L275 88L231 72L222 85L206 70ZM428 88L447 70L477 91L451 84L443 91Z" fill="#ffe9fd" opacity=".62"/>
  <path d="M0 154Q68 86 158 141T350 134T525 123Q570 137 620 154V226H0Z" fill="var(--ridge)"/>
  ${cabin(48,126,'#e17e89')}${cabin(395,136,'#f57e60')}${cabin(432,128,'#d68d73')}
  <path d="M0 163Q84 93 207 152T405 139T620 163V229H0Z" fill="var(--bank)"/>
  <g fill="var(--bank)">${repeat(32,i=>pine(i*19+8,168-39*Math.sin((i*19+8)/620*Math.PI*3)**2,14+i*17%46))}</g>`;
const bridge=`<path d="M0 242H620V288H0Z" fill="#201a47"/>
  ${repeat(5,i=>`<path transform="translate(${i*124} 0)" d="M9 290C15 252 109 252 115 290" fill="var(--water)" stroke="#65558c" stroke-width="5"/>`)}
  <path d="M0 255H620" stroke="#c07b60" stroke-width="9" stroke-dasharray="19 6"/>
  <path d="M0 248H620" stroke="#14132f" stroke-width="6"/>
  <path d="M0 245H620" stroke="#fff4b3" stroke-width="3"/>`;
const landscape=`<svg class="rail-sky" viewBox="0 0 620 288" aria-hidden="true">
  <g fill="#fffbd5">${repeat(46,i=>`<circle cx="${(i*179+41)%620}" cy="${(i*43+5)%133}" r="${1+i%3*.4}"/>`)}
   ${repeat(7,i=>`<g transform="translate(${42+i*85} ${22+i*31%61}) scale(${.58+i%3*.33})">${glint}</g>`)}
  </g>
  <g transform="translate(521 60)"><circle r="57" fill="#fffabd" opacity=".09"/><circle r="44" fill="#ffeebb" opacity=".16"/>
    <circle r="32" fill="#fff4be"/><path d="M-19 8Q-20-10-8-17" stroke="white" stroke-width="5" stroke-linecap="round" fill="none"/></g>
  <g class="rail-far">${peaks}<g transform="translate(-620 0)">${peaks}</g></g>
  <g class="rail-near">${bridge}<g transform="translate(-620 0)">${bridge}</g></g>
</svg>`;

function wheel(x,r) {
  return `<g transform="translate(${x} ${244-r}) scale(${r/27})">
    <circle r="27" fill="#161831"/><circle r="21" fill="url(#express-rim)"/><circle r="16" fill="#963748"/>
    <g class="rail-spokes"><path d="M-15 0H15M0-15V15M-11-11L11 11M11-11L-11 11" fill="none" stroke="#ff8550" stroke-width="6"/>
    <circle r="7" fill="#ffdd67"/><circle cy="-10" r="3" fill="white"/></g>
  </g>`;
}

const wagon=(x,paint)=>`<g transform="translate(${x} 0)">
  <rect x="3" y="120" width="154" height="98" rx="15" fill="url(#${paint})" stroke="#242052" stroke-width="4"/>
  <rect x="23" y="125" width="114" height="66" rx="16" fill="#fff4cf" stroke="#60214a" stroke-width="5"/>
  <path d="M30 184H132" stroke="#ffc580" stroke-width="6" stroke-linecap="round"/>
  <path d="M11 198H148" stroke="#ffe772" stroke-width="6"/>
  <rect x="-2" y="105" width="164" height="19" rx="9" fill="url(#express-roof)" stroke="#31234d" stroke-width="3"/>
  <path d="M10 110H146" stroke="#ffa3a0" stroke-width="4" stroke-linecap="round"/>
  <rect x="2" y="207" width="155" height="12" rx="6" fill="#25234c"/>
  ${wheel(33,19)}${wheel(126,19)}
</g>`;

const train=`<svg class="rail-body" viewBox="0 0 620 288" aria-hidden="true">
  <defs>
    ${[['rim','#fffde9','#8296bf','#49567f'],['gold','#fffa92','#ffbb33','#d45d21'],['roof','#ff927c','#f44d5b','#ae2152'],
       ['jade','#83f8dd','#06abba','#056280'],['indigo','#b4b5ff','#7563db','#452c96'],['steel','#586caa','#28355e','#17132e']]
      .map(([id,a,b,c])=>`<linearGradient id="express-${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".47" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`).join('')}
    <linearGradient id="express-light"><stop stop-color="#ffed8d" stop-opacity="0"/><stop offset="1" stop-color="#fffeb3"/></linearGradient>
  </defs>
  <path d="M188 211H492" stroke="#171531" stroke-width="12"/>
  ${wagon(265,'express-jade')}${wagon(442,'express-indigo')}
  <g stroke="#241c45" stroke-width="4" stroke-linejoin="round">
    <rect x="139" y="91" width="111" height="121" rx="12" fill="url(#express-gold)"/>
    <rect x="154" y="104" width="80" height="76" rx="19" fill="#2b2c63" stroke="#9f542d"/>
    <path d="M163 166H226" stroke="#ff9d4d" stroke-width="7"/>
    <path d="M131 99Q121 99 127 87Q191 61 257 87Q265 100 255 99Z" fill="url(#express-roof)"/>
    <path d="M146 86Q189 73 237 86" fill="none" stroke="#ffb590" stroke-linecap="round"/>
    <path d="M53 100H98L89 118V151H62V118Z" fill="url(#express-steel)"/>
    <rect x="48" y="92" width="55" height="19" rx="6" fill="url(#express-gold)"/>
    <path d="M109 146V128A15 15 0 0 1 139 128V146" fill="url(#express-gold)"/>
    <rect x="36" y="138" width="129" height="65" rx="17" fill="url(#express-jade)"/>
    <path d="M77 141V198M132 141V198" stroke="#ffcd49" stroke-width="10"/>
    <path d="M53 149H144" stroke="#c9fff2" opacity=".72" stroke-width="5" stroke-linecap="round"/>
    <circle cx="104" cy="170" r="19" fill="#113f73" stroke="#ffd149"/>
    <g fill="#ffdf5e" stroke="none" transform="translate(104 170) scale(1.45)">${glint}</g>
    <rect x="34" y="194" width="217" height="20" rx="8" fill="url(#express-roof)"/>
    <path d="M42 206L15 236H57L68 206Z" fill="url(#express-roof)"/>
    <path d="M50 210L35 229M58 211L48 229" stroke="#ffcd68"/>
    <rect x="24" y="154" width="25" height="32" rx="8" fill="#fff094" stroke="#bd4a24"/>
    <path d="M-35 129L34 158V181L-35 210Z" stroke="none" fill="url(#express-light)"/>
  </g>
  ${wheel(83,19)}${wheel(128,19)}${wheel(199,33)}
  <g class="rail-crank"><path d="M124 226L198 211" stroke="#372447" stroke-width="12" stroke-linecap="round"/>
    <path d="M124 225L198 210" stroke="#ffcb6c" stroke-width="6" stroke-linecap="round"/></g>
</svg>`;

// Render the companion’s character instead of duplicating the album thumbnail
// and its clip-path IDs. The sticker itself stays with its owner.
export function conductor(buddy) {
  const motif=stickerDefinition(buddy)?.motif;
  return motif ? art(motif) : '<img src="./assets/guide-luli.webp" alt="">';
}

export function trainScene(place,buddy,seats=[],moving=false) {
  return `<span class="rail-scene rail-${place} ${moving?'rail-moving':''}" dir="ltr" aria-hidden="true">
    ${landscape}
    <span class="rail-express">${train}
      <span class="rail-driver" data-conductor>${conductor(buddy)}</span>
      ${[0,1].map(i=>`<span class="rail-seat seat-${i}">${seats[i]||'<b>?</b>'}</span>`).join('')}
      <span class="rail-steam"><i></i><i></i><i></i></span>
    </span>
  </span>`;
}
