// Small vector props for the crossing and the lock puzzle.
export const riverRabbit = `<svg class="art river-rabbit" viewBox="0 0 100 116" aria-hidden="true">
  <defs><radialGradient id="river-fur" cx=".39" cy=".32" r=".74">
    <stop stop-color="#fffefa"/><stop offset=".65" stop-color="#fff5e5"/><stop offset="1" stop-color="#dfa787"/>
  </radialGradient></defs>
  <g fill="url(#river-fur)" stroke="#ac6349" stroke-width="1.25">
    <circle cx="83" cy="88" r="12"/>
    <ellipse cx="52" cy="84" rx="28" ry="26"/>
    <ellipse cx="33" cy="102" rx="15" ry="9"/><ellipse cx="67" cy="102" rx="15" ry="9"/>
    <ellipse cx="28" cy="81" rx="7" ry="12" transform="rotate(32 28 81)"/>
    <ellipse cx="67" cy="83" rx="7" ry="12" transform="rotate(25 67 83)"/>
    <g class="river-ears">
      <ellipse cx="32" cy="30" rx="12" ry="28" transform="rotate(-21 32 30)"/>
      <ellipse cx="60" cy="30" rx="12" ry="28" transform="rotate(15 60 30)"/>
      <g fill="#ffb8af" stroke="none">
        <ellipse cx="32" cy="30" rx="6" ry="21" transform="rotate(-21 32 30)"/>
        <ellipse cx="60" cy="30" rx="6" ry="21" transform="rotate(15 60 30)"/>
      </g>
    </g>
    <path d="M11 58Q15 29 46 30Q78 29 83 57C96 91 0 92 11 58Z"/>
  </g>
  <g fill="#472333"><ellipse cx="28" cy="53" rx="5.8" ry="7.4"/><ellipse cx="59" cy="53" rx="5.8" ry="7.4"/></g>
  <g fill="white"><circle cx="26" cy="50" r="2.3"/><circle cx="57" cy="50" r="2.3"/></g>
  <g fill="#ffad9f"><ellipse cx="23" cy="64" rx="7" ry="4"/><ellipse cx="66" cy="64" rx="7" ry="4"/></g>
  <path d="M39 59Q44 55 49 59L44 64Z" fill="#a84a42"/>
  <path d="M36 65Q40 70 44 64Q48 70 52 65" fill="none" stroke="#61352d" stroke-width="2" stroke-linecap="round"/>
</svg>`;

export function wovenBasket(locked) {
  return `<svg class="art" viewBox="0 0 100 95" aria-hidden="true">
    <path d="M16 53Q18 -29 84 53" stroke="#954c26" stroke-width="9" fill="none"/>
    <path d="M16 51Q18 -31 84 51" stroke="#ffc25a" stroke-width="4" fill="none"/>
    <path d="M5 43H95L81 86Q50 93 19 86Z" fill="#d37a2b" stroke="#874023" stroke-width="3"/>
    <path d="M13 58H87M17 71H83M23 82H77M25 46L32 86M49 46V88M75 46L68 86" stroke="#ffc258" stroke-width="5"/>
    <g class="river-lid ${locked?'':'unlatched'}">
      <rect x="3" y="31" width="94" height="18" rx="8" fill="#e44a3f" stroke="#8a3820" stroke-width="3"/>
      <path d="M11 38H89" stroke="#fff6db" stroke-dasharray="9 7" stroke-width="9"/>
    </g>
    ${locked?`<path d="M40 51V41A10 10 0 0 1 60 41V51" stroke="#443156" stroke-width="6" fill="none"/>
      <rect x="34" y="45" width="32" height="27" rx="6" fill="#ffd83d" stroke="#603948" stroke-width="3"/>
      <path d="M50 56V63" stroke="#543046" stroke-width="7" stroke-linecap="round"/>`:''}
  </svg>`;
}
