// The family’s second reference shows the crew at the yard. Separate wheels,
// lifting arms and drums let each machine work independently on a small screen.
const wheel=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/22})">
  <circle r="21" fill="#22263a" stroke="#111124" stroke-width="2"/>
  <g class="crew-wheel">
    <circle r="19" fill="none" stroke="#464757" stroke-width="4" stroke-dasharray="5 4"/>
    <circle r="13" fill="url(#metal)" stroke="#141c32" stroke-width="3"/>
    <circle r="8" fill="url(#paint)" stroke="#514534" stroke-width="1.3"/>
    <circle r="3.5" fill="#ffefd7"/><circle cy="-10" r="1.8" fill="#465460"/>
  </g>
 </g>`;

function face(x,y,scale=1,grille=false) {
  const eye=dx=>`<g transform="translate(${dx} 0)">
    <ellipse rx="12.5" ry="14.5" fill="white" stroke="#22283b" stroke-width="2"/>
    <g class="crew-look"><ellipse cx="2" cy="1" rx="5.9" ry="7.5" fill="#222338"/>
      <circle cx="4" cy="-2" r="2.4" fill="white"/></g>
  </g>`;
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    ${eye(-15)}${eye(15)}
    <path d="M-23 17Q0 26 23 16Q3 50 -23 17Z" stroke="#273245" stroke-width="2.3" stroke-linejoin="round" fill="${grille?'#c6d7d6':'#fff9e9'}"/>
    <path d="M-13 21L-12 27M-6 22V31M2 22V32M10 21L9 29M17 20L16 24" stroke="#39404d" stroke-width="${grille?'3.5':'1.5'}"/>
  </g>`;
}

const cab=`<path d="M49 84L52 29H100L114 84Z" fill="url(#glass)" stroke="#243350" stroke-width="4"/>
  <path d="M54 55L74 33H88L58 64Z" fill="#daf8ff" opacity=".45"/>
  <path d="M51 32H103M84 32L89 80" stroke="var(--edge)" stroke-width="5"/>
  <rect x="46" y="23" width="61" height="10" rx="4" fill="url(#paint)" stroke="var(--edge)" stroke-width="2"/>`;
const frame='<rect x="34" y="73" width="112" height="31" rx="10" fill="url(#paint)" stroke="var(--edge)" stroke-width="3"/>';

function scoop() {
  return `<path d="M42 89L27 46L11 81M12 80L18 96H33" fill="none" stroke="var(--edge)" stroke-width="10" stroke-linejoin="round"/>
    <path d="M42 89L27 46L11 81" fill="none" stroke="#ffcd1b" stroke-width="6" stroke-linejoin="round"/>
    ${cab}${frame}
    <path d="M78 55L128 52L140 95H69Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="2"/>
    ${face(108,56,.86,true)}${wheel(53,96,25)}${wheel(105,102,18)}
    <g class="bucket-arm">
      <path d="M72 94L102 114L141 109L144 82" stroke="var(--edge)" stroke-width="10" stroke-linejoin="round" fill="none"/>
      <path d="M72 94L102 114L141 109L144 82" stroke="#ffdb24" stroke-width="6" stroke-linejoin="round" fill="none"/>
      <circle cx="72" cy="94" r="6" fill="url(#metal)"/>
      <path d="M124 81L171 77L177 112L122 118L112 111Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="2"/>
      <path d="M126 87L167 84L171 106L122 110Z" fill="#c57608"/>
      <path d="M123 109L172 104L176 111L120 116Z" fill="#fff479"/>
    </g>`;
}
function muck() {
  return `<g class="tipper-bed">
    <path d="M15 40L90 38L108 72H35Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="3"/>
    <path d="M17 40H87L93 48H21ZM42 52L52 68M65 51L73 67" fill="#fd936a" stroke="#b12729" stroke-width="4"/>
    <rect x="10" y="33" width="84" height="10" rx="4" fill="url(#paint)" stroke="var(--edge)" stroke-width="2"/>
    <path class="tipper-load" d="M26 32H80L77 26H24ZM38 24H76L71 18H32Z" fill="#ffcb76" stroke="#9c4e25" stroke-width="2"/>
    </g>
    <rect x="24" y="80" width="130" height="40" rx="20" fill="#303244" stroke="#141322" stroke-width="3"/>
    ${wheel(47,100,16)}${wheel(88,100,16)}${wheel(132,100,16)}
    <path d="M76 39L152 39L152 84L88 88Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="3"/>
    <path d="M88 27H162L151 49H89Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="3"/>
    <rect x="82" y="25" width="83" height="8" rx="4" fill="#ff816c"/>
    ${face(121,55,.93)}
    <path d="M118 96L163 91L171 113L116 119Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="3"/>
    <path d="M120 111L169 106" stroke="#fda173" stroke-width="4"/>`;
}
function lofty() {
  return `<g class="crane-arm">
    <path d="M54 63L149 19" stroke="var(--edge)" stroke-width="19" stroke-linecap="round"/>
    <path d="M54 62L149 18" stroke="#52b7f9" stroke-width="11" stroke-linecap="round"/>
    <circle cx="148" cy="18" r="6" fill="url(#metal)"/>
    <path class="crane-line" d="M151 25V53" stroke="#35495e" stroke-width="3"/>
    <g class="crane-hook">
      <path d="M151 53V62Q151 73 143 70Q138 68 141 64" stroke="#263d58" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="145" y="48" width="12" height="11" rx="3" fill="#ffbf19" stroke="#884a0c" stroke-width="2"/>
    </g>
    </g>
    <path d="M42 79V49H86V76" fill="url(#glass)" stroke="var(--edge)" stroke-width="5"/>
    <path d="M41 46H88" stroke="#61c9ff" stroke-width="7" stroke-linecap="round"/>
    <path d="M25 73Q62 77 93 62L128 67L123 96L25 104Z" stroke="var(--edge)" stroke-width="3" fill="url(#paint)"/>
    ${wheel(47,102,19)}${wheel(102,103,18)}
    <path d="M72 78Q93 54 132 65L139 98Q105 116 71 96Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="3"/>
    ${face(107,72,1.02)}`;
}
function roley() {
  return `${cab}${frame}${wheel(55,95,26)}
    <rect x="77" y="53" width="65" height="36" rx="16" fill="url(#paint)" stroke="var(--edge)" stroke-width="3"/>
    ${face(110,58,.84)}
    <path d="M70 89H148L160 112H78Z" fill="#317631" stroke="#16472c" stroke-width="4"/>
    <path d="M96 86H152C170 86 170 119 152 119H96Z" fill="url(#metal)" stroke="#273547" stroke-width="2"/>
    <ellipse cx="96" cy="102.5" rx="13" ry="16.5" fill="#33584c" stroke="var(--edge)" stroke-width="2"/>
    <g class="roller-drum"><circle cx="96" cy="102" r="9" fill="url(#paint)"/><circle cx="96" cy="97" r="3" fill="#ecffaf"/></g>
    <path d="M34 51Q32 22 59 14L73 19L67 25L58 23Q45 29 46 54Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="2"/>`;
}
function dizzy() {
  return `<path d="M43 107L85 67L122 107Z" fill="none" stroke="#8c3c0e" stroke-width="11" stroke-linejoin="round"/>
    <path d="M43 107L85 67L122 107Z" fill="none" stroke="#ff941c" stroke-width="6" stroke-linejoin="round"/>
    ${wheel(47,104,17)}${wheel(120,104,17)}
    <g class="mixer-drum">
      <path d="M39 29L64 21L72 37L51 54Z" fill="url(#metal)" stroke="var(--edge)" stroke-width="3"/>
      <rect x="29" y="17" width="43" height="11" rx="5" transform="rotate(-22 51 22)" fill="#555569" stroke="#383542" stroke-width="2"/>
      <path d="M44 47Q50 25 91 20Q144 14 147 50Q151 101 94 92Q42 91 44 47Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="3"/>
      <path d="M87 23Q66 39 80 85" stroke="#ffdf92" stroke-width="7" fill="none"/>
      <path d="M81 27L139 24L141 35L80 40Z" stroke="var(--edge)" stroke-width="2" fill="#fc8532"/>
      ${face(114,52,.91,true)}
    </g>`;
}
function scrambler() {
  return `<g class="quad-body">
    <path d="M53 64H80L93 39M78 33L113 38L123 32" stroke="#29334a" fill="none" stroke-width="9" stroke-linecap="round"/>
    <path d="M22 69Q20 53 42 53L78 58L98 43L145 60L157 87L96 105L29 96Z" stroke="var(--edge)" stroke-width="3" fill="url(#paint)"/>
    <path d="M55 55H88L79 67H54Z" fill="#29354d"/>
    ${wheel(46,96,24)}${wheel(138,96,24)}
    <path d="M87 57L147 59L133 98H95Z" fill="url(#paint)" stroke="var(--edge)" stroke-width="3"/>
    ${face(119,66,.9,true)}
    <path d="M83 95L90 106H141L148 94" stroke="url(#metal)" stroke-width="6" fill="none" stroke-linejoin="round"/>
    <circle cx="111" cy="107" r="6" fill="#454556"/>
    </g>`;
}

const models={
  scoop:[scoop,'#ffe45d','#ffb500','#8d490c'],
  muck:[muck,'#ff8061','#e22a37','#8a1e32'],
  lofty:[lofty,'#71e1ff','#2186ed','#123e84'],
  roley:[roley,'#c1ef58','#64bb37','#205326'],
  dizzy:[dizzy,'#ffcd62','#ff7429','#a43a13'],
  scrambler:[scrambler,'#74c3fa','#255aba','#172757'],
};

// Give each instance its own paint references, including the small buttons.
export function machine(id,place) {
  const [draw,light,body,edge]=models[id];
  const scope=`crew-${place}-${id}-`;
  return `<svg class="crew-machine ${id}" style="--edge:${edge}" viewBox="0 0 184 130" aria-hidden="true">
    <defs>
      <linearGradient id="${scope}paint" x2=".32" y2="1">
        <stop stop-color="${light}"/><stop offset=".48" stop-color="${body}"/><stop offset="1" stop-color="${edge}"/>
      </linearGradient>
      <linearGradient id="${scope}glass" x2="0" y2="1"><stop stop-color="#20334e"/><stop offset="1" stop-color="#87e7ff"/></linearGradient>
      <linearGradient id="${scope}metal" x2="0" y2="1"><stop stop-color="#728298"/><stop offset=".3" stop-color="#fcfeff"/><stop offset=".7" stop-color="#98a6bc"/><stop offset="1" stop-color="#414c63"/></linearGradient>
    </defs>
    <ellipse cx="92" cy="117" rx="72" ry="8" fill="#36291a" opacity=".19"/>
    <g class="crew-chassis">${draw().replaceAll('url(#','url(#'+scope)}</g>
  </svg>`;
}
// Wendy stands on the right side of the yard, facing the machines.
export const wendyFigure = `<svg class="wendy-figure" viewBox="0 0 154 238" aria-hidden="true">
  <defs>
    <radialGradient id="wendy-skin" cx=".42" cy=".36" r=".72">
      <stop stop-color="#ffe2bd"/><stop offset=".77" stop-color="#ffb98d"/><stop offset="1" stop-color="#cf7051"/>
    </radialGradient>
    <linearGradient id="wendy-denim" x2=".85" y2=".6">
      <stop stop-color="#244578"/><stop offset=".45" stop-color="#628ac4"/><stop offset="1" stop-color="#183f74"/>
    </linearGradient>
    <linearGradient id="wendy-hat">
      <stop stop-color="#004685"/><stop offset=".37" stop-color="#4dc3fa"/><stop offset=".76" stop-color="#0872c9"/><stop offset="1" stop-color="#003a7d"/>
    </linearGradient>
  </defs>
  <ellipse cx="80" cy="222" rx="57" ry="9" fill="#44311a" opacity=".22"/>
  <path fill="#f9af35" stroke="#ae642c" stroke-width="3" d="M111 40Q156 22 144 73Q140 88 151 91Q105 96 124 54Z"/>
  <path d="M57 182L52 210Q29 208 29 222Q50 227 69 221L76 181M89 181L96 210Q77 211 79 224Q103 228 121 221L109 179" fill="#80412b" stroke="#552d28" stroke-width="4"/>
  <path fill="url(#wendy-denim)" d="M49 141L43 201Q63 208 74 202L81 168L90 204Q110 207 119 200L109 141Z"/>
  <path fill="#d92e45" d="M59 93Q79 82 103 95Q132 97 128 141L105 140L110 153H49L54 122Q39 134 18 113L28 94L44 101Z"/>
  <path d="M52 92L64 89L70 119H94L96 91L107 94V127L115 155H46L59 120Z" fill="url(#wendy-denim)"/>
  <circle cx="65" cy="121" r="4" fill="#ffd34e"/><circle cx="99" cy="121" r="4" fill="#ffd34e"/>
  <path d="M70 131H95V141Q81 151 70 141Z" fill="none" stroke="#97b5e4" stroke-width="2"/>
  <path fill="url(#wendy-skin)" d="M17 108Q-3 94 7 87L15 94Q2 77 10 76L21 88Q17 72 25 76L29 90Q39 80 37 93L30 108Z"/>
  <circle cx="118" cy="150" r="16" fill="url(#wendy-skin)"/>
  <g transform="rotate(-9 76 56)">
    <ellipse cx="81" cy="54" rx="47" ry="45" fill="#faad37"/>
    <circle cx="117" cy="64" r="10" fill="url(#wendy-skin)"/>
    <ellipse cx="73" cy="61" rx="44" ry="41" fill="url(#wendy-skin)"/>
    <path d="M32 55Q60 54 73 37Q92 59 113 52L118 30L41 23Z" fill="#ffc951"/>
    <ellipse cx="45" cy="64" rx="3.6" ry="5.3" fill="#422431"/><ellipse cx="83" cy="64" rx="3.6" ry="5.3" fill="#422431"/>
    <circle cx="44" cy="62" r="1.4" fill="white"/><circle cx="82" cy="62" r="1.4" fill="white"/>
    <path d="M63 63Q49 74 65 74" fill="#ffa278" stroke="#df825e" stroke-width="1.5"/>
    <path d="M55 81Q67 86 81 78Q70 96 55 81Z" fill="#59202d"/><ellipse cx="94" cy="76" rx="9" ry="5" fill="#f64d4d" opacity=".25"/>
    <path d="M27 39C30-10 120-10 127 43Z" fill="url(#wendy-hat)" stroke="#0a4e93" stroke-width="2"/>
    <path d="M53 35Q52 8 72 5L92 8Q72 7 75 36Z" fill="url(#wendy-hat)"/>
    <path d="M12 47Q15 28 81 33Q129 35 130 49Q72 42 12 50Z" fill="url(#wendy-hat)" stroke="#0c539c" stroke-width="2"/>
  </g>
</svg>`;
