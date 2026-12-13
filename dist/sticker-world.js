// Small vector pieces let the play space fill a phone or a tablet offline.
// Only one play space is mounted, so the gradients are shared by its layers.
const icons = {
  star: '<path d="M32 4 41 22 61 25 46 40 50 60 32 50 14 60 18 40 3 25 23 22Z" fill="#ffb32d"/><path d="M32 8 40 24 55 26 42 36 32 32 15 36 9 27 25 24Z" fill="#ffeb63" stroke="none"/>',
  moon: '<path d="M41 5A28 28 0 1 0 59 41Q41 46 34 32T41 5Z" fill="#ffcc45"/><path d="M10 32Q12 16 25 13" fill="none" stroke="#fff4ae"/>',
  heart: '<path d="M32 57C22 51 4 38 4 23C4 5 24 4 32 17C41 4 60 6 60 23Q60 39 32 57Z" fill="#ff4773"/><path d="M12 24Q12 15 21 15" stroke="#ffc0d3" fill="none"/>',
  bone: '<g transform="rotate(-32 32 32)"><path d="M17 24C14 6 -5 20 7 32C-5 45 14 58 17 40H47C50 58 69 45 57 32C69 19 50 6 47 24Z" fill="#fff4bd" stroke="#ff9842"/><path d="M16 29H48" stroke="white"/></g>',
  note: '<path d="M19 42V13L55 4V43C54 57 29 58 33 45Q35 38 46 38V21L28 26V48C28 62 2 64 6 50Q8 42 19 42Z" fill="#ff6bb9"/>',
  bolt: '<path d="M36 4H54L39 25H57L20 61 26 38H7L24 4Z" fill="#ffcf27"/><path d="M29 10L18 30H34" fill="none" stroke="#fff18a"/>',
  bubble: '<circle cx="32" cy="32" r="26" fill="#41dbff" fill-opacity=".53"/><path d="M13 27Q15 16 27 13" fill="none" stroke-width="7"/><path d="M36 52Q50 48 52 37" stroke="#ffc6fa" fill="none"/><circle cx="43" cy="18" r="3" fill="white" stroke="none"/>',
  shell: '<path d="M20 51C0 34 -1 16 13 16Q16 6 24 10Q32 0 40 10Q50 6 52 16C67 16 62 38 44 51L45 57H19Z" fill="#ff86ac"/><path d="M15 21L26 44M32 14V43M49 21L38 44" stroke="#ffe39e" fill="none"/>',
  fish: '<path d="M44 26Q26 1 5 32Q26 62 44 38L59 48V16Z" fill="#ff9b35"/><circle cx="19" cy="29" r="3" stroke="none" fill="#4e315f"/><path d="M31 22Q38 32 31 42" fill="none"/>',
  flower: '<path d="M22 19C21 0 43 0 42 19C61 10 68 32 49 36C65 53 44 65 32 47C21 65 0 52 15 36C-3 31 3 10 22 19Z" fill="#ff68ad"/><circle cx="32" cy="31" r="10" fill="#ffd138"/>',
  drop: '<path d="M32 4C22 18 10 27 10 39A22 22 0 0 0 54 39C54 27 42 18 32 4Z" fill="#3bc8ff"/><path d="M20 40Q19 33 27 25" fill="none" stroke-width="6"/>',
  leaf: '<path d="M12 51C-2 12 27 15 56 4Q63 65 12 51Z" fill="#8fea49"/><path d="M6 58L43 22M25 39V29M25 39H37" stroke="#248853" fill="none"/>',
  carrot: '<g transform="rotate(40 32 32)"><path d="M32 23Q3 6 25 6L31 14C30 1 44 1 39 13Q62 4 41 23" fill="#6dde57"/><path d="M32 60C25 60 16 27 18 23Q32 13 46 23C48 29 39 60 32 60Z" fill="#ff8d32"/><path d="M25 29H33M28 40H32" stroke="#ffd37e"/></g>',
  bell: '<circle cx="32" cy="51" r="8" fill="#ff824d"/><path d="M9 47C20 33 7 18 26 12Q32 -1 38 12C57 17 44 33 55 47Z" fill="#ffd437"/><path d="M24 30Q24 24 28 22" stroke="#fff5ad"/>',
};

export function treasureIcon(token) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true" stroke="#fff" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${icons[token]}</svg>`;
}

const palettes = [
  ['#704ac8','#ffc29b','#6b56b1','#298d88'], // garden
  ['#3789db','#ffdfa4','#469dcd','#148dbe'], // beach
  ['#211667','#9354e4','#5b43c2','#32268a'], // space
  ['#33318a','#9debd8','#3c7398','#147871'], // forest
  ['#4558cd','#b9fff9','#899fe0','#daeaff'], // snow
  ['#94309b','#ffbf9f','#a24496','#643caa'], // party
  ['#30c6de','#2758c5','#173d95','#17769e'], // reef
  ['#5955c1','#ffcea2','#765bb9','#53a894'], // playground
  ['#269fc5','#fff3b4','#48919d','#88c764'], // picnic
  ['#433791','#ffa09e','#7055aa','#514291'], // city
  ['#3867d4','#ffcbde','#bc74cf','#7e72c9'], // rainbow
  ['#8951c1','#ffc06c','#ba5e88','#f09a54'], // desert
  ['#397abd','#fff0a7','#4fa690','#5cac64'], // orchard
  ['#663fb9','#fcb6e6','#8a5bbe','#674bae'], // castle
  ['#15124f','#524bb6','#342e84','#31366f'], // night
  ['#5d47bc','#ffc5bc','#885fae','#327a90'], // mountains
  ['#463098','#ffac92','#614fad','#3864b6'], // lake
  ['#6454da','#ffb2db','#b390e6','#c4b8fa'], // clouds
  ['#3b4597','#fab674','#7c588e','#976798'], // construction
  ['#8c38b4','#ffbdd4','#bc539e','#8a479c'], // hearts
];
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const group=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const spark=(x,y,s)=>group(x,y,s,'<path d="M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9" fill="#fffcd6"/>');
const cloud=(x,y,s)=>group(x,y,s,'<path d="M-87 9Q-84 -16 -55 -13C-40 -56 14 -50 24 -22Q60 -29 66 1Q92 -1 98 15Q-28 28 -87 9" fill="#fff9e4"/>');
const fir=(x,y,s,color)=>group(x,y,s,`<path d="M-4 0V-32H4V0M-38 -16L-18 -56H-30L-13 -90H-22L0 -137L23 -90H14L31 -56H20L39 -16Z" fill="${color}"/>`);
const bloom=(x,y,s,color)=>group(x,y,s,`<g fill="${color}">${repeat(5,i=>`<ellipse cy="-6" rx="4" ry="6" transform="rotate(${i*72})"/>`)}</g>${dot(0,0,4,'#ffdb6a')}`);
const planet=(x,y,s)=>group(x,y,s,'<g transform="rotate(-27)"><circle r="39" fill="url(#play-planet)"/><path d="M-34 -15Q-3 9 38 -6M-32 17Q2 35 28 22" stroke="#ffebd6" stroke-opacity=".44" stroke-width="5" fill="none"/><path d="M-40 -9C-132 29 126 31 41 -9" stroke="#ffe688" stroke-width="6" fill="none"/></g>');
const balloon=(x,y,s,color)=>group(x,y,s,`<path d="M0 24Q8 51 0 66T1 110" fill="none" stroke="#ffedcb" stroke-width="2"/><ellipse rx="20" ry="26" fill="${color}"/><path d="M-11 -6Q-10 -14 -4 -15" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/>`);
const rainbow=()=>repeat(5,i=>`<circle cx="196" cy="240" r="${202-i*12}" stroke="${['#ff7e9c','#ffbd75','#ffe274','#67ebd1','#998aff'][i]}" stroke-width="13" fill="none" opacity=".8"/>`);
const waves=(x,y)=>group(x,y,1,`<path d="M0 3Q14 -2 32 2T60 1M20 10H43" stroke="#d4fbff" opacity=".55" stroke-linecap="round" stroke-width="3" fill="none"/>`);
const tree=(x,y,s)=>group(x,y,s,`<path d="M0 0V-80M0 -29L-25 -60" fill="none" stroke="#714e63" stroke-width="11"/>${dot(0,-98,41,'#18916b')}${dot(-21,-78,31,'#299d65')}${dot(15,-83,35,'#51be70')}${dot(8,-114,26,'#83d96c')}${repeat(6,i=>dot((i*37)%72-31,-67-i*12,6,'#ff585f'))}`);
function skyline(theme, far) {
  switch (theme) {
    case 2: return planet(345,83,1.2)+planet(22,330,.85)+planet(101,41,.38);
    case 4: case 15: return `<path d="M-30 299L92 109L156 213L288 75L431 281Z" fill="${far}"/><path d="M60 159L92 109L126 164L101 150L90 169L83 149M231 135L288 75L334 141L292 119L268 151L262 124" fill="#fff9f5"/>`;
    case 19: return repeat(14,i=> group((i*79+35)%400,15+(i*57)%217,.35+(i%5)*.18,
      '<path d="M0 18Q-31 -2 -18 -14Q-9 -21 0 -10Q10 -21 18 -14Q31 -2 0 18" fill="#ffcae6" opacity=".74"/>'));
    case 5: return `<path d="M-10 0Q200 104 410 0" fill="none" stroke="#ffdc9f" stroke-width="2"/>${repeat(11,i=>group(12+i*38,10+40*Math.sin(i*.314),1,`<path d="M-11 0L-1 25L12 0Z" fill="${['#ffe36f','#86ece9','#ff84ac'][i%3]}"/>`))}` + balloon(14,145,1.2,'#ff6694')+balloon(376,87,.78,'#65ddff')+balloon(348,125,.93,'#ffb32a');
    case 6: return `<path d="M40 0L95 0L-15 262H-40M170 0H305L163 379H-15M323 0H400L290 312H190" fill="#cdf7ff" opacity=".15"/>${repeat(32,i=>`<circle cx="${i*53%400}" cy="${(i*97)%340}" r="${i%7+2}" stroke="white" stroke-width="1.5" fill="#c8f2ff" fill-opacity=".2" opacity=".45"/>`)}`;
    case 7: return `<g fill="none" stroke="#8b539f" stroke-width="10" stroke-linecap="round"><path d="M-5 291L32 158L82 291M32 158H118L142 291M67 158V236H103V158"/><path d="M348 184Q352 252 270 252" stroke="#ffb758" stroke-width="19"/></g><path d="M327 275V163H389V275" fill="#8063d2"/><path d="M314 166L355 116L399 166" fill="#ff7c90"/>`;
    case 9: case 18: return repeat(14,i=>group(i*31-12,287,1,`<rect y="-${60+i*43%97}" width="34" height="172" fill="${i%2?far:'#58458e'}"/>${repeat(6,j=>`<rect x="${8+j%2*14}" y="-${50+i*43%97-Math.floor(j/2)*16}" width="7" height="9" rx="2" fill="#ffdc8c" opacity="${(i+j)%3===0 ? .23 : .83}"/>`)}`))+(theme===18?'<path d="M42 249V69H161V76H8M42 70L78 36L118 70M132 72V143" stroke="#e7983c" fill="none" stroke-width="8"/>':'');
    case 10: return rainbow();
    case 11: return `<path d="M0 254V148H60L92 225L235 264L322 183L340 126H420V268" fill="${far}"/><path d="M27 307V198M28 259Q3 254 7 230M29 230Q53 233 51 214" fill="none" stroke="#37746b" stroke-width="12" stroke-linecap="round"/>`;
    case 12: return tree(18,286,1.15)+tree(340,241,.89)+tree(393,268,1.17);
    case 13: return repeat(5,i=>group(238+i*37,254,[.7,1,1.32,1,.8][i],`<rect y="-94" width="41" height="111" fill="#ab83ce"/><path d="M-7 -94L20 -141L48 -94Z" fill="#694198"/><rect x="16" y="-79" width="9" height="20" rx="5" fill="#ffeca8"/><path d="M20 -141V-158H43L20 -149Z" fill="#ff6696"/>`));
    case 14: return '<path d="M111 18A43 43 0 1 0 135 91Q61 89 111 18Z" fill="#fff2aa"/>'+planet(334,88,.43);
    case 17: return cloud(360,153,1.06)+cloud(28,222,.91)+cloud(334,332,1.4)+cloud(119,359,1.32);
    case 0: return repeat(9,i=>bloom(i*49,214+i%3*13,.7+(i%3)*.18,i%2?'#ff87ae':'#ffe460'));
    default: return '';
  }
}

function horizon(theme, far, ground) {
  if (theme===2 || theme===17) return '';
  const watery=[1,6,16].includes(theme);
  const grove=[0,3,4,8,14,15,16].includes(theme);
  const pine = theme===4?'#608bc0':theme===14?'#29266b':'#174566';
  const trees = grove ? repeat(11,i=>fir(i*41-7,270+(i%3)*10, (i%4+3)/8,far)) : '';
  const wavesOrHills=watery ?
    `<path d="M0 245Q50 228 101 248T205 246T315 243T418 244V400H0Z" fill="url(#play-hill)"/>${repeat(10,i=>waves((i*89)%380-14,254+i*13))}` :
    `<path d="M0 273C109 199 237 335 400 229V400H0Z" fill="url(#play-hill)"/><path d="M0 296Q97 255 210 302T400 295V400H0Z" fill="${ground}"/><path d="M78 410Q60 368 210 335T167 291Q371 313 255 347T243 420Z" fill="#ffdc8f" opacity=".37"/>`;
  return `${trees}<path d="M0 217C68 199 149 274 243 230T400 199V399H0Z" fill="${far}"/>${wavesOrHills}
    ${grove ? fir(16,337,1.7,pine)+fir(64,312,.93,pine)+fir(360,300,1.36,pine)+fir(397,345,1.8,pine):''}
    ${theme===8?'<path d="M49 349L295 347L361 396L14 400Z" fill="#ff8994"/><path d="M64 363H309M52 378H336M101 351L84 395M173 351V398M244 352L267 396" stroke="#ffc7be" fill="none" stroke-width="8"/>':''}
    ${theme===1?'<path d="M0 310Q40 284 115 331T400 339V410H0Z" fill="#ffd98f"/>':''}`;
}

function foreground(theme) {
  if(theme===2 || theme===17) return spark(281,355,1.1)+spark(151,380,.6);
  if(theme===4) return '<path d="M0 314Q45 322 98 358Q220 372 400 319V410H0Z" fill="#fcfcff"/>';
  if(theme===6) return repeat(2,i=>`<g transform="translate(${i*400} 0) scale(${i?-1:1} 1)"><path d="M20 408Q48 360 32 288M35 357Q68 350 72 325M30 374Q2 355 3 327" stroke="#fa7896" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M79 405Q52 384 91 351T129 405" fill="#3bced4"/></g>`);
  const meadow=[0,3,7,8,12,13,15,16].includes(theme);
  const color=meadow?'#104e62':'#49297c';
  return repeat(2,i=>`<g transform="translate(${i*400} 0) scale(${i?-1:1} 1)">
    <path d="M-5 312Q32 307 39 350Q74 336 91 376Q139 367 171 408H-5Z" fill="${color}"/>
    ${repeat(7,j=>`<ellipse cx="${j*16}" cy="${342+j*8}" rx="10" ry="24" fill="${meadow?j%2?'#1d948d':'#1a6876':j%2?'#7a4fa3':'#573289'}" transform="rotate(${j%2?35:-24} ${j*16} ${342+j*8})"/>`)}
    ${meadow ? bloom(20,361,1.3,'#ff7799')+bloom(51,375,.82,'#f8d869')+bloom(92,388,.9,'#cdb3ff'):spark(61,369,1.2)}
  </g>`);
}

export function playScenery(theme) {
  const [top,sky,far,ground]=palettes[theme];
  const night=[2,6,14].includes(theme);
  const stars=repeat(night?85:28,i=>dot(i*137%400,(i*i*3+i*61)%245,i%3===0?1.8:1,'#fffcda'));
  return `<svg viewBox="0 0 400 400" class="sticker-land" aria-hidden="true">
    <defs>
      <linearGradient id="play-sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset=".67" stop-color="${sky}"/><stop offset="1" stop-color="${far}"/></linearGradient>
      <linearGradient id="play-hill" x2="0" y2="1"><stop stop-color="${ground}"/><stop offset="1" stop-color="${far}"/></linearGradient>
      <linearGradient id="play-planet" x2=".35" y2="1"><stop stop-color="#ffec9a"/><stop offset=".45" stop-color="#ff9479"/><stop offset="1" stop-color="#a242a2"/></linearGradient>
      <radialGradient id="play-glow"><stop stop-color="#fffadb" stop-opacity=".8"/><stop offset="1" stop-color="#fffadb" stop-opacity="0"/></radialGradient>
    </defs>
    <rect width="400" height="400" fill="url(#play-sky)"/>
    <g opacity=".58">${stars}</g>
    ${night?'':`<g opacity=".38">${cloud(27,93,.84)}${cloud(392,61,1.2)}</g>${dot(276,134,74,'url(#play-glow)')}${dot(276,134,26,'#ffedbf')}`}
    ${skyline(theme,far)}${horizon(theme,far,ground)}${foreground(theme)}
    ${repeat(22,i=>spark((i*93+14)%397,18+(i*139)%380,.5+(i%5)*.12))}
    ${dot(200,205,156,'url(#play-glow)')}
  </svg>`;
}
