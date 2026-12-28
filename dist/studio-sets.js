export const scenes={sky:'בַּחָלָל', garden:'בַּגִּנָּה', sea:'בַּיָּם'};

const dots=Array.from({length:52},(_,i)=> {
  const x=(i*547+72)%800, y=(i*i*3+i*131+29)%427;
  return i%7 ? `<circle cx="${x}" cy="${y}" r="${1+i%3}" opacity=".${5+i%5}"/>` :
    `<path transform="translate(${x} ${y})" d="M0 -14 Q2 0 11 0 Q1 2 0 14 Q-2 1 -11 0 Q-1 -2 0 -14"/>`;
}).join('');

const sky=`<defs>
  <radialGradient id="studio-orbit" cx=".35" cy=".18" r=".86"><stop stop-color="#fffba5"/><stop offset=".43" stop-color="#ffae53"/>
    <stop offset=".8" stop-color="#fb5b89"/><stop offset="1" stop-color="#b73890"/></radialGradient>
  <linearGradient id="studio-hills" x2=".25" y2=".95"><stop stop-color="#b889fe"/><stop offset="1" stop-color="#5a47bc"/></linearGradient>
</defs>
<g fill="#fff8cb">${dots}</g>
<g transform="translate(123,110) rotate(-21)">
  <ellipse rx="110" ry="23" fill="none" stroke="#ffcc8a" stroke-width="12"/>
  <circle r="64" fill="url(#studio-orbit)"/>
  <path d="M-110 0a110 23 0 0 0 220 0" stroke="#ffecb7" stroke-width="11" fill="none"/>
</g>
<path d="M573 100l130-70-108 74q-30 15-22-4" fill="#fff3b4" opacity=".45"/>
<path d="M576 79l6 19 20 3-17 10 3 21-15-14-19 8 8-19-11-15 19 2" fill="#ffec8e"/>
<path d="M0 391Q74 367 151 422T371 406T624 381T800 342V500H0" fill="#494098"/>
<path d="M0 451Q125 368 360 433T800 396V500H0" fill="url(#studio-hills)"/>
<g fill="#5944b3" stroke="#bf99ff" stroke-width="4"><ellipse cx="109" cy="454" rx="40" ry="13"/>
  <ellipse cx="191" cy="476" rx="24" ry="7"/><ellipse cx="735" cy="449" rx="32" ry="9"/></g>`;

const coral=`<path d="M0 0Q-22-79 6-118M-10-46Q-60-62-63-101M-9-65Q32-74 40-103M-5-18Q58-31 59-62"
  fill="none" stroke="#fb7783" stroke-width="23" stroke-linecap="round"/>
  <path d="M-11 0Q-50-46-85-25T-11 0M-5 0Q52-153 35-66T-5 0" fill="#64ead4"/>`;
const sea=`<path d="M143 0h54L0 322V196M236 0H399L131 376M405 0H600L249 427M624 0H660L480 322" fill="#ecffff" opacity=".16"/>
  <g fill="#adffff" fill-opacity=".16" stroke="#afffff" stroke-width="2">
    ${Array.from({length:21},(_,i)=>`<circle cx="${(i*479+134)%800}" cy="${(i*i*5+i*83+35)%410}" r="${5+i%5*3}"/>`).join('')}
  </g>
  <path d="M0 365Q250 326 460 430T800 330V500H0" fill="#085b86"/>
  <g transform="translate(73 455) scale(1.3)">${coral}</g><g transform="translate(745 432) scale(-1.1 1.6)">${coral}</g>
  <path d="M0 441Q137 401 327 442T800 404V500H0" fill="#f8ba79" stroke="#ffd695" stroke-width="13"/>
  <path d="M0 475Q90 426 320 476T800 440V500H0" fill="#ffe2a8"/>
  <path d="M682 410l15 31 43-3-34 18 5 27-31-16-35 13 18-28-28-17 40 5" fill="#fc7b65"/>`;

export function backdrop(scene) {
  return scene==='garden'?'':`<svg viewBox="0 0 800 500" aria-hidden="true">${scene==='sea'?sea:sky}</svg>`;
}

export const studioIcon=`<svg viewBox="0 0 80 78" aria-hidden="true" stroke="#11536c" stroke-width="3" stroke-linejoin="round">
  <g transform="rotate(-15 37 38)"><rect x="7" y="10" width="55" height="53" rx="11" fill="#4fdac4"/></g>
  <rect x="16" y="15" width="57" height="55" rx="11" fill="#fffbee"/>
  <path d="M17 43l15-10 12 12 7-5 21 15v6q0 9-12 9H29q-12 0-12-9z" fill="#66dcd0"/>
  <path fill="#ffce46" d="M45 22l5 11 12 2-9 9 2 12-10-6-12 6 2-12-8-9 12-2Z"/>
  <path d="M58 4v14M51 11h14" stroke="#ff964a" stroke-linecap="round" stroke-width="6"/>
</svg>`;
