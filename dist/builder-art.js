// Bob is drawn from the family-supplied reference. The sleeve and eyes
// have separate pivots so the same character can greet and help the player.
export const bobFigure = `<svg class="bob-figure" aria-hidden="true" viewBox="0 0 265 340" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <radialGradient id="bob-skin" cx=".62" cy=".39" r=".67">
   <stop stop-color="#ffcfac"/><stop offset=".64" stop-color="#ffb18d"/><stop offset=".89" stop-color="#ee8769"/><stop offset="1" stop-color="#c55c40"/>
  </radialGradient>
  <radialGradient id="bob-blush"><stop stop-color="#f67763" stop-opacity=".78"/><stop offset="1" stop-color="#fa7566" stop-opacity="0"/></radialGradient>
  <radialGradient id="bob-gold" cx=".67" cy=".23" r=".81">
   <stop stop-color="#fff99b"/><stop offset=".38" stop-color="#ffe240"/><stop offset=".76" stop-color="#ffb604"/><stop offset="1" stop-color="#dd7700"/>
  </radialGradient>
  <linearGradient id="bob-rim" x2="0" y2="1">
   <stop stop-color="#ffe948"/><stop offset=".4" stop-color="#ffc400"/><stop offset="1" stop-color="#c96b00"/>
  </linearGradient>
  <linearGradient id="bob-blue">
   <stop stop-color="#236198"/><stop offset=".35" stop-color="#4ba1dc"/><stop offset=".7" stop-color="#70bde6"/><stop offset="1" stop-color="#255a91"/>
  </linearGradient>
  <linearGradient id="bob-leather" x2=".1" y2="1">
   <stop stop-color="#f7ab55"/><stop offset=".37" stop-color="#c77430"/><stop offset=".8" stop-color="#98401a"/><stop offset="1" stop-color="#622821"/>
  </linearGradient>
  <linearGradient id="bob-metal">
   <stop stop-color="#46556a"/><stop offset=".38" stop-color="#e0f8ff"/><stop offset=".62" stop-color="#92adc7"/><stop offset="1" stop-color="#435168"/>
  </linearGradient>
  <pattern id="bob-checks" width="25" height="25" patternUnits="userSpaceOnUse" patternTransform="rotate(-11)">
   <path fill="#ff9726" d="M0 0h25v25H0z"/>
   <path fill="#ee2914" opacity=".77" d="M0 0h25v12H0zM0 0h12v25H0z" fill-rule="evenodd"/>
   <path fill="#d82917" d="M0 0h12v12H0z"/>
   <path stroke="#812421" opacity=".65" stroke-width="1.8" d="M0 12h25M12 0v25"/>
  </pattern>
  <linearGradient id="bob-shade" x2=".24" y2="1">
   <stop stop-color="#5a1506" stop-opacity="0"/><stop offset=".65" stop-color="#6b1302" stop-opacity=".1"/><stop offset="1" stop-color="#4c170d" stop-opacity=".58"/>
  </linearGradient>
 </defs>
 <ellipse cx="145" cy="324" rx="89" ry="10" fill="#392610" opacity=".22"/>
 <g stroke="#542920" stroke-width="2.5" fill="url(#bob-leather)">
  <path d="M98 285L93 298C60 296 62 321 73 325Q100 332 136 322L135 284Z"/>
  <path d="M157 284L159 322Q197 332 219 326C234 322 228 298 200 298L196 284Z"/>
 </g>
 <path d="M71 319Q94 324 133 316M160 316Q195 326 221 320" stroke="#452c2b" fill="none" stroke-width="6" stroke-linecap="round"/>
 <path d="M96 231L89 291Q112 301 138 294L150 251L155 294Q181 301 205 292L194 231Z" fill="url(#bob-blue)" stroke="#225883" stroke-width="2"/>
 <path d="M96 286L100 238M197 286L188 238M149 255V236" stroke="#bce4fa" stroke-width="2" stroke-dasharray="4 3" fill="none"/>
 <g fill="url(#bob-checks)" stroke="#aa371f" stroke-width="2">
  <path d="M104 163Q79 158 56 132L29 152Q45 185 99 200Z"/>
  <path d="M189 156Q216 153 243 196Q250 212 220 238L196 222L211 201L183 183Z"/>
  <path d="M95 154Q142 138 201 154L198 231H95Z"/>
 </g>
 <g class="bob-wave">
  <path fill="url(#bob-skin)" stroke="#c2694f" stroke-width="1.5" d="M28 106L27 90Q9 78 9 67Q9 62 15 61Q18 61 26 69L17 44C15 37 24 33 28 41L36 55L36 32C37 22 47 23 48 32L50 54L58 39C63 30 72 36 68 45L60 66L70 58C77 53 84 60 78 67L57 90L58 105Z"/>
  <path d="M23 97L62 93L62 147Q46 169 29 151Z" fill="url(#bob-checks)" stroke="#a5311a" stroke-width="2"/>
  <path d="M23 97L62 93L62 147Q46 169 29 151Z" fill="url(#bob-shade)"/>
  <path d="M20 94L61 89L64 105L22 111Z" fill="url(#bob-checks)" stroke="#b43e26" stroke-width="2"/>
 </g>
 <path d="M99 150L116 148L126 184H170L180 148L199 152L192 191L202 224H96L104 184Z" fill="url(#bob-blue)" stroke="#2b6598" stroke-width="2"/>
 <path d="M104 151L114 187H182L192 152M126 198H166V211Q147 225 126 211Z" fill="none" stroke="#daeff8" stroke-width="2" stroke-dasharray="4 2"/>
 <g fill="url(#bob-gold)" stroke="#a6622b" stroke-width="2"><circle cx="115" cy="183" r="6"/><circle cx="181" cy="183" r="6"/></g>
 <path d="M95 218Q146 229 201 217L203 237Q153 250 92 235Z" fill="url(#bob-leather)" stroke="#81391d" stroke-width="2"/>
 <rect x="135" y="223" width="27" height="20" rx="4" stroke="url(#bob-gold)" stroke-width="5" fill="#723211"/>
 <path d="M149 234H163" stroke="#ffd238" stroke-width="3"/>
 <g transform="rotate(8 99 225)">
  <rect x="94" y="206" width="10" height="65" rx="4" fill="#ffd576" stroke="#9a4f1c" stroke-width="2"/>
  <path d="M80 196H104Q118 196 122 209L107 207L104 214H94L91 207H85L85 212H76V193H85V196Z" fill="url(#bob-metal)" stroke="#344456" stroke-width="2"/>
  <path d="M84 222H115L111 249H88Z" fill="url(#bob-leather)" stroke="#823512" stroke-width="2"/>
 </g>
 <path d="M194 232L188 200Q175 190 185 182L189 192L195 191L195 180Q209 185 201 199L208 231Z" fill="url(#bob-metal)" stroke="#455876" stroke-width="2"/>
 <path d="M174 222L211 219L217 253Q203 261 178 256Z" fill="url(#bob-leather)" stroke="#7e391c" stroke-width="2"/>
 <path d="M177 227L207 224L211 249L183 252Z" fill="none" stroke="#ffd385" stroke-dasharray="4 3" stroke-width="1.7"/>
 <path d="M217 211C196 209 197 221 196 232C193 247 214 251 226 229L229 220Z" fill="url(#bob-skin)"/>
 <g class="bob-head" transform="rotate(7 151 97)">
  <path d="M81 98Q65 53 104 49H204Q231 65 217 108Z" fill="#71391e"/>
  <g fill="url(#bob-skin)">
   <ellipse cx="82" cy="105" rx="14" ry="15"/><ellipse cx="219" cy="104" rx="14" ry="15"/>
   <path d="M84 70Q145 38 217 69Q221 106 213 123C202 145 174 161 149 161Q98 158 86 123Q82 110 84 70Z"/>
  </g>
  <path d="M83 72Q138 47 218 67L216 95Q161 73 84 88Z" fill="#a63c12" opacity=".14"/>
  <g fill="url(#bob-blush)"><ellipse cx="111" cy="122" rx="19" ry="14"/><ellipse cx="196" cy="119" rx="18" ry="14"/></g>
  <g class="bob-eyes" fill="#291814">
   <ellipse cx="118" cy="99" rx="5.5" ry="8.1"/><ellipse cx="187" cy="99" rx="5.5" ry="8.1"/>
   <g fill="#fff5df"><circle cx="120" cy="96" r="1.8"/><circle cx="189" cy="96" r="1.8"/></g>
  </g>
  <ellipse cx="155" cy="118" rx="13" ry="7" fill="#bc4b32" opacity=".24"/>
  <ellipse cx="153" cy="113" rx="13" ry="10" fill="url(#bob-skin)"/>
  <path d="M132 130Q152 141 176 128Q158 154 132 130Z" fill="#6c291e" stroke="#9f3c2e" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M77 74C77 -7 213 -15 224 72Q146 55 77 74Z" fill="url(#bob-gold)" stroke="#d3870b" stroke-width="2"/>
  <path d="M139 50L134 11Q146 3 162 9L162 50Z" fill="#d68103"/>
  <path d="M145 48L139 9Q149 3 161 8L166 50Z" fill="url(#bob-gold)"/>
  <path d="M96 50Q101 29 122 22" stroke="#fff5b9" stroke-width="5" stroke-linecap="round" opacity=".68" fill="none"/>
  <path d="M79 66Q147 42 223 63Q237 67 230 78Q153 66 73 81Q65 71 79 66Z" fill="url(#bob-rim)" stroke="#ce7b05" stroke-width="2"/>
  <path d="M85 68Q146 49 217 65" fill="none" stroke="#fff487" stroke-width="3" stroke-linecap="round"/>
 </g>
</svg>`;
export const hardHat = `<svg class="art" aria-hidden="true" viewBox="0 0 110 100">
  <path fill="url(#bob-gold)" stroke="#a85b08" stroke-width="3" d="M13 65Q13 20 55 17Q95 20 96 65Z"/>
  <path fill="#d58b04" d="M43 54L40 18Q55 10 68 18L65 54Z"/>
  <path fill="url(#bob-gold)" d="M47 52L44 17Q54 11 66 17L63 52Z"/>
  <path d="M24 49Q26 37 35 33" stroke="#fff8b0" stroke-linecap="round" stroke-width="6" fill="none"/>
  <path fill="url(#bob-rim)" stroke="#a85b08" stroke-width="3" d="M11 60Q52 47 97 60L104 73Q107 79 100 80Q61 88 11 81Q3 80 5 73Z"/>
  <path d="M15 64Q58 53 94 64" fill="none" stroke="#fff391" stroke-width="4" stroke-linecap="round"/>
</svg>`;
