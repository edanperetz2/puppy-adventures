// Vector puppets based on the family's Super Wings references. Each cockpit,
// engine, arm and rotor has its own pivot in the 240 x 180 drawing.
export const flightCrew=[
  {id:'jett',name:'Jett',color:'red',action:'מַמְרִיא לַשָּׁמַיִם',paint:['#ff856a','#f22424','#ab0626']},
  {id:'donnie',name:'Donnie',color:'yellow',action:'מְתַקֵּן אֶת הַכָּנָף',paint:['#fff476','#ffb410','#e16a0c']},
  {id:'dizzy',name:'Dizzy',color:'pink',action:'מְסוֹבֶבֶת אֶת הַמַּדְחֵפִים',paint:['#ffb6e5','#f155a1','#b91667']},
  {id:'jerome',name:'Jerome',color:'blue',action:'עוֹשֶׂה סִבּוּב',paint:['#4cbbff','#0265cf','#122e84']},
  {id:'mira',name:'Mira',color:'green',action:'צוֹלֶלֶת בֵּין הַבּוּעוֹת',paint:['#c4ff45','#54c413','#008342']},
  {id:'pets',name:'Super Pets',color:'red',secondColor:'pink',action:'טָסִים יַחַד',paint:['#ff967a','#ff3735','#b9152d']},
];

const mirror=piece=>`${piece}<g transform="translate(240 0) scale(-1 1)">${piece}</g>`;
function paint([light,mid,dark]) {
  return `<defs>
    <radialGradient id="body" cx=".36" cy=".14" r=".89">
      <stop stop-color="${light}"/><stop offset=".53" stop-color="${mid}"/><stop offset=".93" stop-color="${dark}"/><stop offset="1" stop-color="${mid}"/>
    </radialGradient>
    <linearGradient id="wing" x2=".08" y2="1">
      <stop stop-color="${light}"/><stop offset=".28" stop-color="${mid}"/><stop offset=".92" stop-color="${dark}"/>
    </linearGradient>
    <linearGradient id="ice" x2=".16" y2="1">
      <stop stop-color="#75c3fc"/><stop offset=".61" stop-color="#d4f5ff"/><stop offset="1" stop-color="#ecf6ff"/>
    </linearGradient>
    <radialGradient id="chin" cx=".33" cy=".11" r=".9">
      <stop stop-color="white"/><stop offset=".66" stop-color="#e3ebfc"/><stop offset="1" stop-color="#9aacca"/>
    </radialGradient>
    <linearGradient id="steel">
      <stop stop-color="#3c4c69"/><stop offset=".2" stop-color="#def7ff"/><stop offset=".58" stop-color="#8ba6be"/><stop offset="1" stop-color="#33456a"/>
    </linearGradient>
    <radialGradient id="lens" cx=".32" cy=".1" r="1">
      <stop stop-color="#546992"/><stop offset=".65" stop-color="#11172d"/><stop offset=".98" stop-color="#1381b7"/>
    </radialGradient>
  </defs>`;
}
function eyes({pink=false,pet=false,small=false}={}) {
  const iris=`<ellipse rx="${pet?9:10}" ry="11" fill="${pink?'#a51b65':'url(#lens)'}" stroke="#1e2542" stroke-width="1.6"/>
    <circle cy="-1" r="7.6" fill="#0e1429" stroke="none"/>
    <circle cx="-3" cy="-5" r="3.4" fill="white" stroke="none"/><circle cx="4" cy="3" r="1.6" fill="white" stroke="none"/>`;
  return `<g transform="translate(120 64) scale(${small ? .82 : 1})" fill="white">
    <path d="M-48 12Q-49-6-38-13Q-19-23 0-11Q23-23 37-13Q49-7 48 12Q5 25-48 12Z" stroke="${pink?'#cf4e85':'#528ccd'}" stroke-width="1.6"/>
    ${pink?'<path d="M-20-4Q-28-1-36-8M-20 0Q-29 3-36-1M20-4Q28-1 36-8M20 0Q29 3 36-1" stroke="#542240" stroke-width="2.4" fill="none"/>':''}
    <g class="sky-look"><g transform="translate(-18 2)">${iris}</g><g transform="translate(18 2)">${iris}</g></g>
  </g>`;
}

function smile(x=120,y=113,size=1) {
  return `<g transform="translate(${x} ${y}) scale(${size})" stroke-width="1.8" stroke="#3c2b4a">
    <path fill="#3b1b31" d="M-29-4Q-5 4 28-5Q19 15 0 15Q-17 15-29-4Z"/>
    <path fill="#ff6a80" stroke="none" d="M-13 10Q-7 6 0 9Q9 5 14 10Q1 18-13 10Z"/>
    <path fill="white" stroke="none" d="M-25-2Q-5 4 24-3Q6 7-20 3Z"/>
  </g>`;
}
function legs(wheels=false) {
  return mirror(`<g class="sky-leg">
    <path d="M82 116H111L103 159H74Z" fill="url(#steel)"/>
    <path fill="url(#wing)" d="M76 129Q93 127 105 139L101 163 65 163Z"/>
    <path d="M67 157Q81 151 99 159L100 172H55Q54 161 67 157Z" fill="url(#body)"/>
    <path d="M58 168H96" stroke="#263450" stroke-width="5"/>
    <path stroke="white" stroke-width="3" d="M68 161 78 159"/>
    ${wheels?'<circle cx="71" cy="147" r="11" fill="#222c48"/><circle cx="71" cy="147" r="6" fill="url(#steel)"/>':''}
  </g>`);
}
function arms(tool=false) {
  function arm(withTool) {
    return `<g class="sky-arm">
      <path fill="url(#steel)" d="M75 78 80 105 36 128 29 109Z"/>
      <rect x="42" y="83" width="32" height="33" rx="11" fill="url(#body)" transform="rotate(-29 58 99)"/>
      <path d="M27 94 50 103 54 118 34 137 13 121Z" fill="url(#wing)"/>
      <path d="M21 111 38 122" stroke="#fff" stroke-width="5"/>
      ${withTool?`<path stroke="#374e7a" fill="url(#steel)" d="M13 124 17 83Q1 72 15 56V70L23 73 31 68V57Q44 76 27 84L23 126Z"/>`:''}
      <g fill="#40506f"><rect x="8" y="108" width="21" height="21" rx="6"/><path stroke="#a3bbd6" d="M10 114H24M11 120H23"/><rect x="22" y="106" width="9" height="12" rx="4" fill="#607ca2"/></g>
    </g>`;
  }
  return arm(tool)+`<g transform="translate(240 0) scale(-1 1)">${arm(false)}</g>`;
}

function jett() {
  return `${legs()}${arms()}
    ${mirror(`<g class="sky-wing">
      <path fill="url(#wing)" d="M105 64 58 13 39 8 51 49 8 43Q1 46 8 56L80 80Z"/>
      <path stroke="#fff3d5" stroke-width="4" d="M50 21 64 27M9 48 49 53"/>
      <path fill="url(#body)" d="M27 59Q24 28 48 34L59 37 58 67 38 67Z"/>
      <circle cx="49" cy="52" r="18" fill="url(#steel)"/><circle cx="49" cy="52" r="14" fill="#284466"/>
      <g class="sky-turbine" stroke="#6dbdd7" stroke-width="3"><path d="M37 52H61M49 40V64M41 44 57 60M41 60 57 44"/></g>
      <circle cx="49" cy="52" r="7" fill="url(#chin)"/>
    </g>`)}
    <path d="M102 23 104 7 135 7 138 23" fill="url(#body)"/><path d="M111 14h17" stroke="white" stroke-width="4"/>
    <path fill="url(#body)" d="M57 86Q54 18 118 16Q178 15 182 84Z"/>
    <path fill="url(#ice)" stroke="#9c1224" stroke-width="4" d="M66 79 72 44Q94 23 120 31Q148 23 169 45L175 79Z"/>
    ${eyes()}
    <path d="M91 21Q114 14 149 22L131 36Q120 46 108 37Z" fill="#ffb514" stroke="#da4420"/>
    <path fill="#fff" d="M109 20H131L127 32 120 36 112 31Z"/><path fill="#e93e29" stroke="none" d="M114 23H127L117 27H126L118 32 119 29 114 29Z"/>
    ${mirror('<path fill="#fff" stroke="#c8d8f6" d="M68 49 64 75 58 80V61Z"/><path stroke="#5acafc" d="M62 61v10"/>')}
    <path fill="url(#body)" d="M56 79Q78 67 120 70Q180 68 187 87Q200 119 163 139Q123 156 80 141Q38 123 56 79Z"/>
    <path fill="url(#chin)" d="M51 97Q118 115 189 96Q191 149 120 148Q57 147 51 97Z"/>
    <path d="M69 80Q85 75 98 76" stroke="#ffb8a4" stroke-width="4" fill="none"/>
    ${mirror('<ellipse cx="71" cy="93" rx="6" ry="4" fill="#ffc53c" stroke="#cd3c1a"/>')}
    <circle cx="120" cy="98" r="8" fill="url(#lens)" stroke="#425776" stroke-width="2.5"/>
    ${smile(120,118,1.02)}`;
}

function donnie() {
  return `${legs(true)}${arms(true)}
    ${mirror(`<path fill="url(#wing)" d="M78 46 42 47 38 21 24 15 21 53 8 54 16 74 69 72Z"/>
      <rect x="43" y="43" width="26" height="35" rx="8" fill="#096db7"/>
      <path d="M50 51V65" stroke="#53baff" stroke-width="4"/>`)}
    <path fill="url(#body)" d="M60 93Q61 27 113 26Q170 14 179 86Q202 142 130 151Q53 152 52 110Z"/>
    <path fill="url(#wing)" d="M62 49Q67 16 118 14Q170 11 180 48L190 52 185 60Q105 43 55 61L51 54Z"/>
    <path fill="url(#wing)" stroke="#d68009" d="M102 38 107 10 131 9 138 38Z"/><path d="M78 31Q86 23 96 23" stroke="#ffffc2" stroke-width="4"/>
    <path d="M56 63H184" stroke="#176294" stroke-width="9"/>
    <rect x="68" y="43" width="104" height="45" rx="19" fill="url(#ice)" stroke="#0a6eaf" stroke-width="6"/>
    ${eyes({small:true})}
    <path d="M54 98Q65 82 112 83H152Q181 83 187 100Q193 151 124 151Q49 150 54 98" fill="url(#body)"/>
    <path d="M100 88Q120 81 140 88L131 107Q119 112 109 107Z" fill="#105ba1" stroke="#247fc1"/>
    <path stroke="#479ee0" stroke-width="3" d="M108 90 114 103M120 89V105M132 90 126 103"/>
    ${mirror('<circle cx="73" cy="104" r="4" fill="url(#steel)"/><path stroke="#814321" d="M54 75h9M53 81h9M52 87h9"/>')}
    ${smile(120,120,1.23)}`;
}
const heart=`<path d="M0 8Q-18-5-9-9Q-4-12 0-6Q6-13 10-8Q17-3 0 8Z" stroke="white" fill="#f32685"/>`;
function dizzyHead() {
  return `<rect x="60" y="37" width="120" height="109" rx="45" fill="url(#body)"/>
    <path fill="#ffafd6" d="M67 94Q59 45 91 46H148Q182 44 173 94Z" stroke="#c31970" stroke-width="4"/>
    <g transform="translate(0 6)">${eyes({pink:true})}</g>
    <g transform="translate(120 53) scale(.7)">${heart}</g>
    <path fill="url(#chin)" d="M60 96Q82 85 120 85Q161 84 180 96Q192 147 118 148Q53 145 60 96Z"/>
    <path fill="#ee74a6" stroke="#cb4a87" d="M113 95Q120 90 127 95L127 99H113Z"/>
    <path d="M72 106H84M156 106H168" stroke="#ff97ad" stroke-width="6"/>
    ${smile(120,114,.88)}`;
}
function dizzy() {
  return `${mirror(`<g class="sky-leg">
      <path fill="url(#wing)" d="M72 124H102L93 165 76 167Z"/>
      <path fill="url(#chin)" d="M71 134 99 147V159L73 149Z"/>
      <path d="M92 162 87 171H52Q42 171 46 159Q47 155 53 163Z" fill="url(#wing)"/>
      <circle cx="80" cy="167" r="7" fill="url(#steel)"/>
    </g>
    <g class="sky-arm">
      <path fill="url(#body)" d="M70 81 28 65 15 73 27 104 69 122Z"/>
      <rect x="19" y="68" width="31" height="45" rx="13" fill="url(#wing)"/>
      <g transform="translate(35 90) rotate(-18)">${heart}</g>
      <path fill="url(#chin)" d="M28 118 42 110 56 120 44 132Z"/>
    </g>
    <path fill="url(#wing)" d="M85 34 47 32 40 48 77 55Z"/>
    <path fill="#ed4099" d="M41 41H52L47 64H42Z"/>
    <ellipse cx="48" cy="34" rx="44" ry="12" fill="#fff0f7" stroke="#c12a74" stroke-width="4"/>
    <g class="sky-rotor"><path fill="#ec4394" stroke="none" d="M8 34Q15 21 48 32Q84 25 88 34Q71 43 48 36Q21 43 8 34Z"/></g>
    <ellipse cx="48" cy="32" rx="10" ry="6" fill="url(#chin)"/>
    <rect x="70" y="23" width="27" height="21" rx="8" fill="url(#wing)"/>
    <path stroke="#ff9cda" stroke-width="3" d="M76 32V39M82 30V38M88 29V37"/>`)}
    ${dizzyHead()}
    <g class="sky-sidekick"><g transform="translate(85 -6) scale(.29)">${pinkPet()}</g></g>`;
}

function jerome() {
  return `${legs(true)}${arms()}
    ${mirror(`<g class="sky-wing">
      <path d="M107 74 45 9 27 4 42 66 8 58 13 72 66 97Z" fill="url(#wing)"/>
      <path d="M28 8 45 13 56 26 32 20Z" fill="#fff"/>
      <path d="M45 28 59 35 51 40 68 49 43 44 51 38 41 35Z" fill="#ffdf20" stroke="none"/>
      <path d="M19 70 55 81" stroke="#ffe01d" stroke-width="5"/>
    </g>`)}
    <path d="M59 87Q66 17 117 16Q173 16 182 86L172 124Q144 154 92 143Q55 127 59 87Z" fill="url(#body)"/>
    <path d="M54 57 67 20 81 20 70 47 85 57Z" fill="#ffc021" stroke="none"/>
    <path d="M143 56 172 52 186 27 182 64 140 69Z" fill="#ffd620" stroke="none"/>
    <g transform="translate(-8 -3) rotate(-6 120 60)">
      <path fill="url(#ice)" stroke="#ffe140" stroke-width="7" d="M75 67Q83 31 121 40Q155 29 167 66L158 80H80Z"/>
      ${eyes({small:true})}
    </g>
    <path d="M63 71Q78 55 111 75Q144 96 116 115L69 129Q32 119 63 71Z" fill="url(#body)" stroke="#0951a0"/>
    <path d="M72 82Q88 90 70 127Q28 128 17 111Q36 86 72 82Z" fill="#13337d"/>
    <path stroke="#7ecafd" stroke-width="4" fill="none" d="M70 76Q84 68 103 77"/>
    <g transform="rotate(-18 143 111)">${smile(142,111,.81)}</g>`;
}

function mira() {
  return `<g class="sky-bubbles" fill="#a3faff" stroke="white">
      <circle cx="40" cy="55" r="9"/><circle cx="22" cy="79" r="5"/><circle cx="203" cy="46" r="8"/><circle cx="216" cy="64" r="4"/>
    </g>${legs()}
    ${mirror(`<path fill="url(#body)" d="M98 71Q59 29 15 47L64 83 22 97 18 123 83 106Z"/>
      <path d="M27 97 20 119 38 120 52 102Z" fill="url(#chin)"/>
      <g class="sky-arm">
        <rect x="32" y="73" width="48" height="52" rx="19" fill="url(#wing)"/>
        <path d="M44 113 59 122 43 142 21 132Z" fill="url(#body)"/>
        <path d="M26 128 43 139 31 148 15 138Z" fill="#034562"/>
        <circle cx="49" cy="94" r="16" fill="#096647"/>
        <g class="sky-fan" fill="white" stroke="none">
          <path d="M49 94Q32 90 40 84Q46 80 49 94Q52 77 59 85Q65 91 49 94Q65 98 58 104Q52 109 49 94Q45 111 39 103Q34 97 49 94Z"/>
          <circle cx="49" cy="94" r="4" fill="#ffdf18"/>
        </g>
      </g>`)}
    <path fill="url(#body)" d="M61 82Q58 22 115 20Q177 16 180 83L184 101Q190 147 121 149Q59 149 55 102Z"/>
    <path fill="url(#body)" d="M114 22 132 7 135 24Z"/>
    <path fill="url(#chin)" d="M55 104Q109 127 185 102Q188 151 120 148Q60 148 55 104Z"/>
    <path fill="url(#ice)" d="M70 73Q71 32 118 36Q168 30 170 73L157 88Q115 97 79 86Z" stroke="#ffdd17" stroke-width="6"/>
    ${eyes({small:true})}
    ${mirror('<circle cx="85" cy="30" r="6" fill="#ffcb20" stroke="#d48623"/><ellipse cx="73" cy="97" rx="7" ry="3" stroke="none" fill="#ffcb65"/>')}
    ${smile(120,121,.72)}`;
}
function redPet() {
  return `${mirror(`<path d="M91 60 41 22 30 30 72 74 40 113 18 123 60 132 85 113" fill="url(#body)"/>
      <circle cx="33" cy="27" r="16" fill="#ff8c1d" stroke="#c13518"/><circle cx="29" cy="21" r="6" fill="#ffdc69" stroke="none"/>`)}
    <rect x="50" y="31" width="140" height="129" rx="57" fill="url(#body)"/>
    <rect x="63" y="52" width="114" height="79" rx="33" fill="url(#ice)"/>
    <g transform="translate(0 15)">${eyes({pet:true})}</g>
    <path fill="url(#wing)" d="M63 92H177V120H65Z"/>
    <path fill="url(#chin)" d="M50 110Q115 130 190 110Q174 164 122 161Q63 161 50 110Z"/>
    ${mirror('<circle cx="68" cy="106" r="8" fill="#ffbf12" stroke="#d8471a"/>')}
    ${smile(120,134,.66)}`;
}
function pinkPet() {
  return `<g fill="#ea3687" stroke="#9e1e66">
    ${mirror(`<path d="M101 44 65 15H57L80 52 41 80 59 133 98 119Z"/>
      <ellipse cx="55" cy="16" rx="27" ry="8" fill="#ef68ae" stroke-width="6"/>
      <g transform="translate(55 98)">${heart}</g>`)}
    <rect x="61" y="30" width="118" height="123" rx="42" fill="#ff78ba"/>
    <path fill="#ffc3e8" d="M66 87Q61 48 87 45H154Q182 46 174 89Z"/>
    <g transform="translate(0 6)">${eyes({pink:true,pet:true})}</g>
    <path fill="url(#chin)" d="M62 108Q120 90 179 108Q177 156 120 155Q63 155 62 108Z"/>
    ${mirror('<circle cx="76" cy="99" r="7" fill="#ffbd1f" stroke="#da691f"/>')}
    ${smile(120,120,.8)}
  </g>`;
}
function pets() {
  return `<g class="sky-pet-pink"><g transform="translate(99 2) rotate(9 66 52) scale(.62)">${pinkPet()}</g></g>
    <g class="sky-pet-red"><g transform="translate(-13 53) rotate(-9 75 60) scale(.74)">${redPet()}</g></g>`;
}

const fleet={jett,donnie,dizzy,jerome,mira,pets};
export function aircraft(id,place) {
  const {paint:palette}=flightCrew.find(c=>c.id===id);
  const svg=`<svg aria-hidden="true" viewBox="0 0 240 180" class="crew-machine sky-craft sky-${id}">
    ${paint(palette)}
    <g class="sky-fuselage" stroke="#263357" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${fleet[id]()}</g>
  </svg>`;
  const prefix='flight-'+place+'-'+id+'-';
  return svg.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix);
}
function cloud(x,y,size) {
  return `<g transform="translate(${x} ${y}) scale(${size})"><path fill="#fff" d="M10 50C-14 48 0 19 20 26C17 2 55-11 66 15Q94 7 93 34C114 24 129 50 107 50Z"/>
    <path fill="#daefff" d="M9 44Q30 46 37 37Q54 43 67 36Q73 42 110 43Q119 46 107 50H10Z"/></g>`;
}

const palm=`<path stroke="#9f572f" stroke-width="9" fill="none" d="M0 0Q-19-39-6-70"/>
  <path fill="#076857" d="M-6-70Q9-99 36-76Q12-79-6-65Q30-71 26-41Q9-62-6-62Q-5-39-30-35Q-20-48-11-64Q-39-62-49-50Q-47-80-6-70"/>
  <path fill="#46bc50" d="M-6-70Q14-89 34-80Q3-102-7-74Q-23-104-47-85Q-22-83-6-65Q-39-81-49-54Q-23-67-6-65Q16-67 27-47Q22-75-6-70"/>`;

// Scenery uses a continuous horizon across the home card, the show and the
// destination. The control tower and runway give way to the island on takeoff.
export function horizon(airfield=false) {
  const tower=`<g transform="translate(22 66)">
    <path fill="#4561a1" d="M41 72 34 176H90L81 72Z"/><path fill="#eff5ff" d="M43 72 39 176H70L66 72Z"/>
    <path stroke="#374771" stroke-width="6" d="M61 35V4M41 44V19"/><circle cx="61" cy="6" r="6" fill="#ff404a"/>
    <path fill="#f14e44" d="M8 31 39 19H87L114 31V40H8Z"/><path fill="#4760a2" d="M10 38 27 77H95L113 38Z"/>
    <path stroke="#22689b" stroke-width="3" fill="#77dcff" d="M13 39 23 62H99L110 39Z"/>
    <path stroke="white" stroke-width="4" d="M39 40 43 62M64 40V62M89 40 84 62"/>
    <path fill="#fa4a40" d="M19 64H103V72H19Z"/><path fill="#284580" d="M5 34H117V42H5Z"/>
    <path stroke="#748cc8" stroke-width="7" d="M51 97h13m-13 22h13m-13 22h13"/>
  </g>
  <path fill="#8ad947" d="M0 213Q290 180 640 224V300H0Z"/><path fill="#6cb542" d="M0 252Q300 203 640 230V300H0Z"/>
  <path fill="#56688b" stroke="#e8f0ff" stroke-width="5" d="M-12 246 652 224V269L-12 308Z"/>
  <path stroke="#fffac4" stroke-width="7" stroke-dasharray="38 27" d="M0 277 640 247"/>
  <g transform="translate(547 129)"><path d="M0 0V108" stroke="#374e86" stroke-width="6"/><circle r="7" fill="#ffce29"/>
    <path fill="#f34e42" d="M0 8 26 5 77 24 75 35 27 32 0 37Z"/><path fill="white" d="M17 6 29 6 28 32 16 34ZM47 13 58 17 55 34 42 33Z"/></g>`;
  return `<svg class="sky-horizon" aria-hidden="true" viewBox="0 0 640 300" preserveAspectRatio="none">
    <circle cx="514" cy="71" r="75" fill="#fff6b2" opacity=".26"/><circle cx="514" cy="71" r="50" fill="#ffdb64" stroke="#fff4bf" stroke-width="6"/>
    ${cloud(29,39,1.12)}${cloud(414,66,.84)}${cloud(561,42,1.04)}${cloud(169,95,.64)}
    <path fill="#6eb4dc" d="M0 166 58 121 89 151 147 91 235 165 293 124 332 150 384 108 434 155 585 110 640 154V240H0Z"/>
    <path fill="#e2f8ff" d="M112 127 147 91 184 122 159 118 147 126 135 119ZM357 134 384 108 409 131 382 124Z"/>
    <path fill="#3799b0" d="M0 152Q100 114 210 175Q310 130 440 168Q560 104 640 144V236H0Z"/>
    <path fill="#75c777" d="M0 160Q97 121 250 198Q407 196 640 148V219H0Z"/>
    <path fill="#13b7db" d="M0 188H640V300H0Z"/>
    <path stroke="#95f5ef" fill="none" stroke-linecap="round" stroke-width="5" d="M12 201h91m467 10h51M16 247h42m49-21h78m145-18h60m-267 76h87m292 2h110m-219-39h111"/>
    ${airfield?tower:`<ellipse cx="450" cy="254" rx="182" ry="30" fill="#8af8ea"/><ellipse cx="450" cy="248" rx="171" ry="29" fill="#ffd375"/>
      <ellipse cx="443" cy="235" rx="140" ry="23" fill="#92db3b"/><g transform="translate(572 234) scale(1.3)">${palm}</g>
      <g transform="translate(328 231) scale(-.69 .69)">${palm}</g>`}
  </svg>`;
}
