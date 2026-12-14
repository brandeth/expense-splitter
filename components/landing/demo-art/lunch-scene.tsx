/* Converted from app/assets/icons/office-lunch-crew.svg, then given motion classes (see AGENTS.md, "Demo group cards"). */

/**
 * Office Lunch Crew: two friends eating rice bowls with a coffee between them, inline so its parts can move on hover (classes like `ds-move` are
 * animated in app/globals.css). The night sky shows on the light theme only; on
 * dark the card's navy stands in for it. Decorative: the card's title names it.
 */
export function LunchScene({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 347 225"
      preserveAspectRatio="xMidYMid slice"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
      <linearGradient id="lunch-sky" x2=".78" y2="1"><stop offset="0" stopColor="var(--demo-sky-1)"/><stop offset="1" stopColor="var(--demo-sky-2)"/></linearGradient>
      <linearGradient id="lunch-cloud" x2=".1" y2="1"><stop offset="0" stopColor="var(--demo-cloud-1)"/><stop offset="0.5" stopColor="var(--demo-cloud-2)"/><stop offset="1" stopColor="var(--demo-cloud-3)"/></linearGradient>
      <linearGradient id="lunch-hair" x2=".78" y2="1"><stop offset="0" stopColor="#4e576c"/><stop offset="0.5" stopColor="#333e53"/><stop offset="1" stopColor="#202a3f"/></linearGradient>
      <linearGradient id="lunch-hairshade" x2=".78" y2="1"><stop offset="0" stopColor="#242e43"/><stop offset="0.5" stopColor="#374155"/><stop offset="1" stopColor="#232d40"/></linearGradient>
      <linearGradient id="lunch-sleeve" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="#557cca"/><stop offset="0.5" stopColor="#4164a5"/><stop offset="1" stopColor="#36518b"/></linearGradient>
      <linearGradient id="lunch-cap" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="#4d70bb"/><stop offset="0.5" stopColor="#2c4984"/><stop offset="1" stopColor="#203964"/></linearGradient>
      <linearGradient id="lunch-brim" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="#5b86db"/><stop offset="0.5" stopColor="#4066ad"/><stop offset="1" stopColor="#315291"/></linearGradient>
      <linearGradient id="lunch-skin" x2=".1" y2="1"><stop offset="0" stopColor="#ffc098"/><stop offset="0.5" stopColor="#ffb587"/><stop offset="1" stopColor="#ffc69a"/></linearGradient>
      <linearGradient id="lunch-face" x2=".1" y2="1"><stop offset="0" stopColor="#ffbc94"/><stop offset="0.5" stopColor="#ffb789"/><stop offset="1" stopColor="#ffc799"/></linearGradient>
      <radialGradient id="lunch-blush"><stop offset="0" stopColor="#fa8657" stopOpacity="0.7"/><stop offset="0.5" stopColor="#fa8e63" stopOpacity="0.42"/><stop offset="1" stopColor="#fca773" stopOpacity="0"/></radialGradient>
      <linearGradient id="lunch-tee" x2=".78" y2="1"><stop offset="0" stopColor="#e3e3eb"/><stop offset="0.5" stopColor="#fcf9f4"/><stop offset="1" stopColor="#fff9ed"/></linearGradient>
      <linearGradient id="lunch-bowl-porcelain" x2="1" y2="0"><stop offset="0%" stopColor="#30466b"/><stop offset="33%" stopColor="#1d2b48"/><stop offset="67%" stopColor="#233655"/><stop offset="100%" stopColor="#1d2c49"/></linearGradient>
      <linearGradient id="lunch-bowl-veg" x2="0" y2="1"><stop offset="0%" stopColor="#477f7a"/><stop offset="100%" stopColor="#264759"/></linearGradient>
      <linearGradient id="lunch-bowl-rice" x2="0" y2="1"><stop offset="0%" stopColor="#fff5dc"/><stop offset="100%" stopColor="#ffc899"/></linearGradient>
      <linearGradient id="lunch-bowl-slice" x2=".85" y2="1"><stop offset="0%" stopColor="#ffebbc"/><stop offset="50%" stopColor="#ffaa68"/><stop offset="100%" stopColor="#ff8a42"/></linearGradient>
      <linearGradient id="lunch-cup-cup" x2="1" y2="0"><stop offset="0%" stopColor="#fffcf3"/><stop offset="33%" stopColor="#ffe7d1"/><stop offset="67%" stopColor="#fff3df"/><stop offset="100%" stopColor="#e9c4a0"/></linearGradient>
      <linearGradient id="lunch-cup-sleeve" x2="1" y2="0"><stop offset="0%" stopColor="#f3cda7"/><stop offset="33%" stopColor="#e9ac7b"/><stop offset="67%" stopColor="#f4bf8e"/><stop offset="100%" stopColor="#e9ae7e"/></linearGradient>
      <linearGradient id="lunch-cup-cap" x2="0" y2="1"><stop offset="0%" stopColor="#4768a2"/><stop offset="50%" stopColor="#324e80"/><stop offset="100%" stopColor="#253b62"/></linearGradient>
      <linearGradient id="lunch-cup-band" x2="1" y2="0"><stop offset="0%" stopColor="#526fa3"/><stop offset="50%" stopColor="#304b78"/><stop offset="100%" stopColor="#426095"/></linearGradient>
      <linearGradient id="lunch-dusk" x2=".65" y2=".72"><stop stopColor="var(--demo-dusk-1)"/><stop offset="1" stopColor="var(--demo-dusk-2)"/></linearGradient>
      <linearGradient id="lunch-cold" x1="0" y1="0" x2=".68" y2=".97"><stop stopColor="#5b80cb"/><stop offset=".43" stopColor="#4164a5"/><stop offset="1" stopColor="#304b80"/></linearGradient>
      <linearGradient id="lunch-table" x2="0" y2="1"><stop stopColor="var(--demo-table-1)"/><stop offset="1" stopColor="var(--demo-table-2)"/></linearGradient>
      </defs>
      <rect className="theme-show-light" width="347" height="225" fill="url(#lunch-sky)"/>
      <g className="lunch-evening">
      <path fill="url(#lunch-cloud)" d="M19 199Q1 134 32 129C5 61 55 22 113 36Q152 45 162 85Q178 74 195 81C200 42 227 17 262 17C310 17 342 61 315 111Q342 118 336 174L309 208H35Z"/>
      <path fill="url(#lunch-dusk)" d="M13 178Q1 134 32 129C14 92 36 48 72 38Q141 16 162 85Q178 75 196 82Q226 92 230 124Q255 154 313 101Q348 110 337 168Q328 191 329 211H48Z"/>
      <path fill="var(--demo-shadow-1)" d="M145 208Q146 180 168 174Q202 158 219 203L203 213H151Z"/>
      <path className="ds-move demo-spark" fill="none" stroke="#558af3" strokeWidth="4" d="M159 35 165 46M176 28V44M193 35l-6 11"/>
      </g>
      <g className="lunch-table">
      <path fill="url(#lunch-table)" d="M5 217Q10 209 19 207H322Q333 207 341 217Z"/>
      <path d="M5 216.4H341" stroke="#263650" strokeWidth=".65"/>
      </g>
      <g className="lunch-friend-in-cap">
      <g className="lunch-hoodie">
      <path fill="url(#lunch-cold)" d="M12 207C9 191 5 145 37 127C36 116 44 106 55 106L83 109L112 121Q120 121 121 132C135 138 138 145 145 166Q158 198 147 207Z"/>
      <path fill="#304f87" d="M31 207Q46 194 48 167Q55 134 38 128Q44 120 56 125L90 142L108 132Q127 133 113 152L91 168L72 190 78 207Z" opacity=".38"/>
      <path fill="#304e83" d="M52 109Q66 104 76 110L79 122Q65 116 52 109Z"/>
      <path fill="none" stroke="#2c4f83" strokeWidth="1.2" d="M38 127Q44 119 56 125L83 139M39 132Q52 143 49 165M99 144Q111 140 120 132M102 145 103 165M128 151Q125 161 126 172M81 136Q92 142 100 144"/>
      <path fill="url(#lunch-cold)" d="M12 209Q-2 202 4.5 178C10 161 21 129 35 128C44 128 53 147 48 166L58 162Q58 179 67 180C51 204 32 214 12 209Z"/>
      <path fill="none" stroke="#2b4d83" strokeWidth="1.05" d="M16 180Q21 174 33 172L51 165M13 178Q17 173 26 173M35 207Q51 200 61 185M43 168Q38 185 51 190M47 167Q47 160 50 156M37 132Q48 134 49 159"/>
      </g>
      <path fill="url(#lunch-skin)" d="M72 119Q82 113 83 96L109 117 100 131Q101 135 94 139Q82 126 72 119Z"/>
      <path fill="#e77850" opacity=".78" d="M93 113L108 119 102 127Q97 126 93 113Z"/>
      <g className="lunch-smiling-face ds-move demo-lunch-cap-head">
      <path fill="url(#lunch-face)" d="M84 83Q105 58 128 68C133 75 135 86 131 96L133 104Q133 107 129 108Q126 116 120 124Q117 129 108 125Q96 120 89 109Z"/>
      <path fill="#e28b5f" opacity=".57" d="M97 86L105 75 130 73 128 67 96 72Z"/>
      <ellipse cx="119" cy="103" rx="12" ry="9.5" fill="url(#lunch-blush)" opacity=".77"/>
      <path fill="url(#lunch-hairshade)" d="M70 88L95 69 126 64Q139 63 138 82L135 79 135 88 132 84Q130 75 128 70L109 73Q109 81 101 84L99 91Q96 93 93 90L89 101 85 108 82 106 80 109 77 106 73 107 70 102 70 99Q60 100 63 95Z"/>
      <path fill="url(#lunch-skin)" d="M94 90C91 80 81 83 82 92Q82 100 90 101Z"/>
      <path d="M85 89Q89 85 91 94M89 101l1.7 5" stroke="#eb895b" strokeWidth="1.3" fill="none"/>
      <path fill="#263041" d="M114 84Q114 80 121 81Q127 81 124 85Q119 83 114 84ZM130 87Q131 83 134 86L133 89Z"/>
      <path fill="#fff7e1" d="M115 92Q120 94 122 92L122 95Q117 95 115 92"/>
      <path fill="none" stroke="#80534a" d="M115 92.4Q116 94 119 94" strokeWidth=".9"/>
      <ellipse cx="120.9" cy="93.3" rx="1.25" ry="2.1" fill="#323041"/>
      <path d="M129 95Q130 100 133 104 133 109 125 106" stroke="#e27e57" strokeWidth="1.25" fill="none"/>
      <path d="M113 106Q119 111 125 111Q123 119 117 116Q112 113 113 106Z" fill="#773b39"/>
      <path d="M113 106Q120 110 125 111L124 113Q116 112 113 106Z" fill="#fff"/>
      <path d="M115 113Q119 114 121 116Q117 118 115 113Z" fill="#f68a70"/>
      </g>
      <g className="lunch-cap ds-move demo-lunch-cap-head">
      <path fill="url(#lunch-cap)" d="M71 88C66 52 110 39 127 62Q102 76 71 88Z"/>
      <path fill="#3d5d9b" d="M87 55Q87 51 92 52L93 54Z"/>
      <path d="M80 83Q76 67 88 55M101 70Q107 56 117 54" stroke="#4566aa" opacity=".66" fill="none"/>
      <path fill="#334f89" d="M107 72L135 64Q146 59 150 65Q150 73 138 76Q137 69 127 71Z"/>
      <path fill="url(#lunch-brim)" d="M71 88Q115 63 132 61C143 60 148 62 150 66Q145 62 137 67Q129 72 109 74Z"/>
      </g>
      <g className="lunch-left-chopsticks ds-move demo-chopsticks-left">
      <path d="M63 134 108.5 168M60 140 112 165" fill="none" stroke="#1d2f48" strokeWidth="1.85"/>
      <path d="M63 134 81 148M60 140 75 147" fill="none" stroke="#263a56" strokeWidth="2.6"/>
      <path fill="url(#lunch-skin)" d="M53 167Q59 163 64 151Q66 143 74 144L85 143L88 146 93 150Q95 155 89 153L86 152 93 157Q94 160 91 162Q90 165 87 165Q86 169 76 168L74 172Q71 177 65 178L61 182Q53 179 53 167Z"/>
      <path d="M73 150Q82 148 89 153M72 156Q82 155 91 161M73 162Q82 161 87 165" fill="none" stroke="#ea8a61" strokeWidth="1.05"/>
      </g>
      </g>
      <g className="lunch-friend-in-glasses">
      <g className="lunch-overshirt">
      <path fill="url(#lunch-cold)" d="M204 206Q215 173 225 149Q231 131 244 126L266 111 285 103Q291 103 294 110Q320 114 328 128C337 143 340 166 343 183L331 194 281 205Z"/>
      <path fill="url(#lunch-tee)" d="M254 117L283 121 274 141 277 185H258L254 139Z"/>
      <path stroke="#cfd7e5" fill="none" strokeWidth="1.2" d="M256 135Q265 143 277 136"/>
      <path fill="url(#lunch-sleeve)" d="M254 116 249 125 246 140 253 135 260 147 259 131Z"/>
      <path fill="url(#lunch-sleeve)" d="M283 103Q292 103 293 115L294 136 282 131 274 141Z"/>
      <path fill="none" stroke="#263e6b" opacity=".66" strokeWidth="1.25" d="M249 124 246 140 253 135 260 146M274 141 282 131 294 136 293 110M232 134Q238 148 236 174M303 150Q306 165 307 181M315 127Q304 134 305 161M307 173Q323 162 341 170"/>
      <path fill="url(#lunch-cold)" d="M311 181C313 174 334 174 342 181Q344 188 338 188L311 193Z"/>
      </g>
      <path fill="url(#lunch-skin)" d="M247 114L259 127V131Q265 137 274 131L285 108 275 89Z"/>
      <path fill="#ec8155" opacity=".81" d="M246 114Q261 117 270 103 267 117 258 123Z"/>
      <g className="lunch-glasses-and-face ds-move demo-lunch-glasses-head">
      <path fill="url(#lunch-hair)" d="M224 92Q219 90 219 82Q210 80 216 68Q212 56 226 51Q230 40 245 44Q263 36 271 49Q286 47 286 63Q295 66 290 79Q292 84 285 88Q284 95 280 94L275 96 267 93Z"/>
      <path fill="url(#lunch-hairshade)" d="M220 74Q213 61 229 58Q232 46 251 57Q264 67 276 56Q278 63 274 65L284 72 266 89 228 84Z"/>
      <path fill="url(#lunch-face)" d="M225 78Q225 64 232 63L240 60Q249 70 259 68Q261 77 266 80L269 81C271 69 283 72 281 82Q280 89 274 92Q270 106 261 112Q249 122 241 118C230 111 227 103 227 94Z"/>
      <path d="M226 72Q229 65 240 62Q251 72 259 69L259 67Q246 68 241 59L230 62Z" fill="#ec9367" opacity=".64"/>
      <path fill="none" d="M234 59Q240 54 249 62Q257 68 268 61M226 52Q216 54 215 65" stroke="#485065" strokeWidth="1.05" opacity=".58"/>
      <path d="M272 81Q273 74 278 78M274 80l1 3M236 88Q236 92 234 96Q234 99 239 97" stroke="#e28359" strokeWidth="1.3" fill="none"/>
      <ellipse cx="252" cy="94" rx="12" ry="9" fill="url(#lunch-blush)" opacity=".64"/>
      <path fill="#313046" d="M225 80Q228 73 233 77Q235 80 231 79Q229 78 225 80M241 74Q239 70 247 70Q252 70 252 74Q246 72 241 74"/>
      <g transform="rotate(-10 241 85)">
      <g stroke="#2c364c" strokeWidth="1.4" fill="#ffffff" fillOpacity=".065">
      <rect x="225" y="78" width="10" height="15" rx="4.9"/>
      <rect x="241" y="76" width="13" height="16.5" rx="6.5"/>
      <path fill="none" d="M235 83Q238 80 241 83M254 81H265M222 80H225"/>
      </g>
      <ellipse fill="#2b2b39" cx="230.4" cy="85.6" rx="1.4" ry="2.35"/>
      <ellipse fill="#2b2b39" cx="247.5" cy="84.5" rx="1.45" ry="2.5"/>
      </g>
      <path fill="#733431" d="M237 102Q245 102 253 97C253 108 242 113 237 102Z"/>
      <path fill="#fffdf7" d="M238 102Q245 101 252 97L251 100Q244 105 240 104Z"/>
      <path fill="#f78d73" d="M242 107Q245 104 250 105Q247 110 242 107Z"/>
      </g>
      <g className="lunch-arms">
      <path fill="url(#lunch-skin)" d="M310 181C318 174 332 176 339 181Q341 204 335 208Q329 212 279 208L281 192 311 186Z"/>
      <path fill="none" stroke="#ee966a" strokeWidth="1.1" d="M310 186Q316 186 322 188M312 182Q320 176 330 178"/>
      <path fill="url(#lunch-skin)" d="M198 207Q189 195 201 179L208 165 220 161Q220 176 224 184L222 207Z"/>
      <path d="M220 200l-3 7" fill="none" stroke="#e9865d" strokeWidth="1.05"/>
      </g>
      <g className="lunch-right-chopsticks ds-move demo-chopsticks-right">
      <path d="M209 127 250 166M206 132 255 163" fill="none" stroke="#1d304d" strokeWidth="1.8"/>
      <path d="M209 127 225 142M206 132 222 142" fill="none" stroke="#354768" strokeWidth="2.1"/>
      <path fill="url(#lunch-skin)" d="M207 168C206 161 204 142 212 140Q216 138 227 140L236 146Q239 151 233 150L229 148Q241 154 235 158Q235 161 231 162Q229 164 225 164Q224 173 218 174L215 175Q208 175 207 168Z"/>
      <path d="M215 145Q224 143 233 150M214 151Q223 151 227 154L235 157M215 157Q227 157 231 161M217 164Q220 163 225 164M220 164L221 171" fill="none" stroke="#e98960" strokeWidth="1.1"/>
      </g>
      </g>
      <g className="lunch-lunch">
      <g fill="#111c31" opacity=".52">
      <ellipse cx="106" cy="214" rx="36" ry="2.7"/>
      <ellipse cx="172" cy="213" rx="21" ry="2.5"/>
      <ellipse cx="254" cy="214" rx="35" ry="2.7"/>
      </g>
      <g className="lunch-left-bowl" transform="translate(64 165.5)">
      <rect x="26" y="42" width="34" height="8" rx="3.5" fill="#213452"/>
      <g transform="scale(1 1.1)">
      <ellipse cx="43" cy="16" rx="40" ry="9.5" fill="#102039"/>
      <path fill="url(#lunch-bowl-veg)" d="M7 21Q8 13 13 13Q15 7 21 8Q28 1 34 10L47 15Q49 10 53 10Q56-1 64 4Q72 4 73 14L76 22Z"/>
      <path fill="#53938b" opacity=".6" d="M14 13q1-5 6-3l-2 3 3 3-6-1-1 4-4-1ZM57 7l5-3-2 4 4 3-5-1-3 2Z"/>
      <path fill="url(#lunch-bowl-rice)" d="M25 19Q27 10 34 10Q40 2 48 7L56 13 57 22Z"/>
      <path fill="url(#lunch-bowl-slice)" d="M17 22Q24 13 30 12Q43 10 48 17Q56 5 67 12Q73 12 80 21Q53 32 17 22Z"/>
      <path fill="#fff1d8" d="M36 23Q39 12 49 17Q54 19 56 23Z"/>
      <path fill="none" stroke="#ffce93" strokeWidth="1.2" d="M25 18q4-5 12-3M29 20q3-4 8-2M56 19q3-7 9 0M41 9l3 1M45 12l2 1"/>
      <path fill="none" stroke="#487771" strokeWidth="2.3" d="M14 15l3 1 1-3M24 10l3 2 3-4M62 6l1 4 4-2"/>
      <path fill="url(#lunch-bowl-porcelain)" d="M3 15C5 26 81 26 83 15Q81 34 64 42Q62 44 54 44H32Q24 44 22 42Q6 34 3 15Z"/>
      <path fill="none" stroke="#475d85" strokeWidth="1.1" d="M3 15C5 26 81 26 83 15"/>
      </g>
      </g>
      <g className="lunch-right-bowl" transform="translate(210 165)">
      <rect x="26" y="42" width="34" height="9" rx="3.5" fill="#253756"/>
      <g transform="scale(1 1.12)">
      <ellipse cx="43" cy="16" rx="40" ry="9.5" fill="#102039"/>
      <path fill="url(#lunch-bowl-veg)" d="M7 21Q8 13 13 13Q15 7 21 8Q28 1 34 10L47 15Q49 10 53 10Q56-1 64 4Q72 4 73 14L76 22Z"/>
      <path fill="#53938b" opacity=".6" d="M14 13q1-5 6-3l-2 3 3 3-6-1-1 4-4-1ZM57 7l5-3-2 4 4 3-5-1-3 2Z"/>
      <path fill="#507361" d="M9 20Q15 13 24 17L22 22ZM57 23Q67 16 75 19L74 23Z"/>
      <path fill="url(#lunch-bowl-slice)" d="M16 23Q22 15 31 14Q39 4 50 10L69 17 75 22Z"/>
      <path fill="none" stroke="#ffd395" strokeWidth="1.25" d="M22 19q6-5 16-3M29 21q2-3 7-3M33 12l8 2M37 10l6 2"/>
      <g transform="rotate(-9 58 15)">
      <ellipse cx="58" cy="15.5" rx="10.6" ry="6.7" fill="#fff5de"/>
      <ellipse cx="58" cy="15.4" rx="6.4" ry="4.1" fill="#ffa653"/>
      <ellipse cx="56" cy="14.2" rx="1.5" ry=".75" fill="#ffc57c"/>
      </g>
      <path fill="url(#lunch-bowl-porcelain)" d="M3 15C5 26 81 26 83 15Q81 34 64 42Q62 44 54 44H32Q24 44 22 42Q6 34 3 15Z"/>
      <path fill="none" stroke="#475d85" strokeWidth="1.1" d="M3 15C5 26 81 26 83 15"/>
      </g>
      </g>
      <g className="lunch-coffee" transform="translate(150 148.2) scale(.966 .98)">
      <path d="M6 15H40L35 64Q34.5 68 11 65Z" fill="url(#lunch-cup-cup)"/>
      <path d="M7 18Q22 22 39 18L40 15H6Z" fill="#d6a886" opacity=".6"/>
      <path d="M6 29Q24 31 40 29L37 51Q23 54 9 51Z" fill="url(#lunch-cup-sleeve)"/>
      <path d="M7 29Q22 31 39 29" fill="none" stroke="#ffe1bb" strokeWidth="1"/>
      <path d="M6 14 8 8Q9 6 23 6Q37 6 38 8L40 14Z" fill="url(#lunch-cup-cap)"/>
      <path d="M4 13Q22 11 42 13L43 17Q42 19 3 18Z" fill="url(#lunch-cup-band)"/>
      <path d="M5 13Q24 14 41 13" stroke="#5978af" strokeWidth=".9" fill="none"/>
      <ellipse cx="23" cy="8.4" rx="14.4" ry="1.8" fill="#4b699c"/>
      </g>
      </g>
    </svg>
  );
}
