/* Converted from app/assets/icons/trip-to-japan.svg, then given motion classes (see AGENTS.md, "Demo group cards"). */

/**
 * Trip to Japan: three friends share a map under cherry blossoms as a bullet train passes Mount Fuji, inline so its parts can move on hover (classes like `ds-move` are
 * animated in app/globals.css). The night sky shows on the light theme only; on
 * dark the card's navy stands in for it. Decorative: the card's title names it.
 */
export function JapanScene({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 420 264"
      preserveAspectRatio="xMidYMid slice"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
      <linearGradient id="jp-sky" x2=".78" y2="1"><stop offset="0" stopColor="var(--demo-sky-1)"/><stop offset="1" stopColor="var(--demo-sky-2)"/></linearGradient>
      <linearGradient id="jp-cloud" x2=".1" y2="1"><stop offset="0" stopColor="var(--demo-cloud-1)"/><stop offset="0.5" stopColor="var(--demo-cloud-2)"/><stop offset="1" stopColor="var(--demo-cloud-3)"/></linearGradient>
      <linearGradient id="jp-fuji" x2=".78" y2="1"><stop offset="0" stopColor="var(--demo-fuji-1)"/><stop offset="0.5" stopColor="var(--demo-fuji-2)"/><stop offset="1" stopColor="var(--demo-fuji-3)"/></linearGradient>
      <linearGradient id="jp-snow" x2="1" y2=".2"><stop offset="0" stopColor="#fff1db"/><stop offset="0.3333333333333333" stopColor="#f8ecde"/><stop offset="0.6666666666666666" stopColor="#e2ecfb"/><stop offset="1" stopColor="#b4ccec"/></linearGradient>
      <linearGradient id="jp-hills" x2=".78" y2="1"><stop offset="0" stopColor="var(--demo-hills-1)"/><stop offset="0.5" stopColor="var(--demo-hills-2)"/><stop offset="1" stopColor="var(--demo-hills-3)"/></linearGradient>
      <linearGradient id="jp-bush" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="var(--demo-bush-1)"/><stop offset="1" stopColor="var(--demo-bush-2)"/></linearGradient>
      <linearGradient id="jp-track" x2=".1" y2="1"><stop offset="0" stopColor="var(--demo-track-1)"/><stop offset="0.5" stopColor="var(--demo-track-2)"/><stop offset="1" stopColor="var(--demo-track-3)"/></linearGradient>
      <linearGradient id="jp-train" x2=".1" y2="1"><stop offset="0" stopColor="#f3e7d9"/><stop offset="0.5" stopColor="#fff2e0"/><stop offset="1" stopColor="#e0e7f5"/></linearGradient>
      <linearGradient id="jp-railblue" x2=".1" y2="1"><stop offset="0" stopColor="#7497d5"/><stop offset="0.5" stopColor="#456ab1"/><stop offset="1" stopColor="#31538d"/></linearGradient>
      <linearGradient id="jp-window" x2="1" y2=".2"><stop offset="0" stopColor="#1d2c4e"/><stop offset="0.5" stopColor="#36548d"/><stop offset="1" stopColor="#1a2948"/></linearGradient>
      <linearGradient id="jp-branch" x2="1" y2=".2"><stop offset="0" stopColor="#252331"/><stop offset="0.5" stopColor="#493747"/><stop offset="1" stopColor="#6c5155"/></linearGradient>
      <linearGradient id="jp-bloom" x2=".78" y2="1"><stop offset="0" stopColor="#ffdad6"/><stop offset="0.5" stopColor="#ffb9b5"/><stop offset="1" stopColor="#f29789"/></linearGradient>
      <linearGradient id="jp-rose" x2=".78" y2="1"><stop offset="0" stopColor="#ffd2ca"/><stop offset="0.5" stopColor="#ffaea7"/><stop offset="1" stopColor="#e6887d"/></linearGradient>
      <linearGradient id="jp-hair" x2=".78" y2="1"><stop offset="0" stopColor="#4e576c"/><stop offset="0.5" stopColor="#333e53"/><stop offset="1" stopColor="#202a3f"/></linearGradient>
      <linearGradient id="jp-hairshade" x2=".78" y2="1"><stop offset="0" stopColor="#242e43"/><stop offset="0.5" stopColor="#374155"/><stop offset="1" stopColor="#232d40"/></linearGradient>
      <linearGradient id="jp-space" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="var(--demo-chair-1)"/><stop offset="0.5" stopColor="var(--demo-chair-2)"/><stop offset="1" stopColor="var(--demo-chair-3)"/></linearGradient>
      <linearGradient id="jp-strap" x2="1" y2=".2"><stop offset="0" stopColor="#385382"/><stop offset="0.5" stopColor="#21395b"/><stop offset="1" stopColor="#132439"/></linearGradient>
      <linearGradient id="jp-blue" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="#5a83d8"/><stop offset="0.5" stopColor="#4368aa"/><stop offset="1" stopColor="#385693"/></linearGradient>
      <linearGradient id="jp-sleeve" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="#557cca"/><stop offset="0.5" stopColor="#4164a5"/><stop offset="1" stopColor="#36518b"/></linearGradient>
      <linearGradient id="jp-back" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="#4766aa"/><stop offset="0.5" stopColor="#324e85"/><stop offset="1" stopColor="#192c51"/></linearGradient>
      <linearGradient id="jp-cap" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="#4d70bb"/><stop offset="0.5" stopColor="#2c4984"/><stop offset="1" stopColor="#203964"/></linearGradient>
      <linearGradient id="jp-brim" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="#5b86db"/><stop offset="0.5" stopColor="#4066ad"/><stop offset="1" stopColor="#315291"/></linearGradient>
      <linearGradient id="jp-skin" x2=".1" y2="1"><stop offset="0" stopColor="#ffc098"/><stop offset="0.5" stopColor="#ffb587"/><stop offset="1" stopColor="#ffc69a"/></linearGradient>
      <linearGradient id="jp-face" x2=".1" y2="1"><stop offset="0" stopColor="#ffbc94"/><stop offset="0.5" stopColor="#ffb789"/><stop offset="1" stopColor="#ffc799"/></linearGradient>
      <linearGradient id="jp-neck" x2=".1" y2="1"><stop offset="0" stopColor="#d46947"/><stop offset="0.5" stopColor="#ffad7e"/><stop offset="1" stopColor="#ffd0a4"/></linearGradient>
      <linearGradient x2=".78" y2="1"><stop offset="0" stopColor="#f78f61"/><stop offset="1" stopColor="#ffb98a"/></linearGradient>
      <linearGradient id="jp-warm" x2=".1" y2="1"><stop offset="0" stopColor="#ee8961"/><stop offset="0.5" stopColor="#ffb47e"/><stop offset="1" stopColor="#ffc494"/></linearGradient>
      <radialGradient id="jp-blush"><stop offset="0" stopColor="#fa8657" stopOpacity="0.7"/><stop offset="0.5" stopColor="#fa8e63" stopOpacity="0.42"/><stop offset="1" stopColor="#fca773" stopOpacity="0"/></radialGradient>
      <linearGradient id="jp-ivory" x2=".78" y2="1"><stop offset="0" stopColor="#fff2de"/><stop offset="0.5" stopColor="#fbe6d7"/><stop offset="1" stopColor="#f8d8bd"/></linearGradient>
      <linearGradient id="jp-tee" x2=".78" y2="1"><stop offset="0" stopColor="#e3e3eb"/><stop offset="0.5" stopColor="#fcf9f4"/><stop offset="1" stopColor="#fff9ed"/></linearGradient>
      <linearGradient id="jp-paper" x2=".1" y2="1"><stop offset="0" stopColor="#ffebd9"/><stop offset="0.5" stopColor="#f0ebe5"/><stop offset="1" stopColor="#dddfe3"/></linearGradient>
      <linearGradient id="jp-map" x2=".1" y2="1"><stop offset="0" stopColor="#cad8e9"/><stop offset="0.5" stopColor="#dfebf7"/><stop offset="1" stopColor="#b4cde5"/></linearGradient>
      <linearGradient id="jp-water" x2=".1" y2="1"><stop offset="0" stopColor="#b7d2f6"/><stop offset="0.5" stopColor="#8eaee0"/><stop offset="1" stopColor="#7597cd"/></linearGradient>
      <linearGradient id="jp-bag" x2=".78" y2="1"><stop offset="0" stopColor="#263958"/><stop offset="0.5" stopColor="#182640"/><stop offset="1" stopColor="#111c31"/></linearGradient>
      <linearGradient x2=".78" y2="1"><stop offset="0" stopColor="#fa7a6f"/><stop offset="1" stopColor="#fa9680"/></linearGradient>
      <linearGradient id="jp-end" x2=".78" y2="1"><stop offset="0" stopColor="var(--demo-end-1)"/><stop offset="1" stopColor="var(--demo-end-2)"/></linearGradient>
      </defs>
      <rect className="theme-show-light" width="420" height="264" fill="url(#jp-sky)"/>
      <g className="jp-landscape">
      <path fill="url(#jp-cloud)" d="M20 186Q13 136 31 134C32 101 66 94 96 119Q112 97 145 94C135 63 169 37 201 57C227 4 323-10 351 59C375 45 403 62 396 93Q418 94 420 114V160L371 172 72 201Z"/>
      <path fill="#304873" d="M362 73Q368 65 374 76ZM180 77l-1-4 3-2q2 3-2 6Z"/>
      <g className="jp-mount-fuji">
      <path fill="url(#jp-fuji)" d="M64 131C142 112 206 85 259 39Q262 36 266 37Q276 38 285 36.8Q290 36 294 41C325 72 370 95 420 114V141L62 154Z"/>
      <path fill="#1d3159" opacity=".31" d="M255 66Q232 92 200 104L167 109 202 96ZM278 67Q270 85 269 101L264 93ZM282 63Q316 96 343 105L300 84ZM307 66 325 79 350 92Z"/>
      <path fill="#4868a8" opacity=".35" d="M256 65Q239 83 211 97L232 84ZM268 66 260 85 258 82ZM285 74Q291 91 301 106L291 95ZM299 66Q319 90 346 104L323 89Z"/>
      <path fill="url(#jp-snow)" d="M215 73Q234 61 258 39C262 35 265 38 270 37Q276 36.4 281 37Q288 35 293 40Q313 60 332 73L319 69 307 64 310 73 295 64 293 67 296 76Q288 71 279 66L276 61 275 65 268 70 269 63 257 76 258 72 249 79Q255 72 256 64Q251 64 243 69L232 78 242 65Q231 70 215 73Z"/>
      <path fill="#c7dbf3" d="M239 73 265 46 255 63 248 66ZM256 76 269 63 266 69ZM282 37C281 46 286 54 293 67L297 64 305 69Q291 53 282 37Z"/>
      <path fill="none" stroke="#b6cde9" strokeWidth="1.1" opacity=".85" d="M287 42q5 8 16 18M302 54l12 10"/>
      </g>
      <path fill="url(#jp-hills)" d="M63 128C111 117 176 119 214 94C241 91 281 108 278 134L284 154 59 162Z"/>
      <path fill="var(--demo-shadow-3)" d="M20 180Q13 133 32 133Q32 121 48 119Q57 104 79 115C91 105 106 114 117 120Q133 116 148 114Q152 111 159 114Q164 111 177 113Q183 113 181 119Q200 116 208 132L251 144Q271 133 283 135Q284 131 295 130Q299 123 311 126Q312 116 324 117Q329 111 337 115Q338 108 350 111Q355 101 362 110Q369 104 376 107Q380 104 391 107L420 113V163H265L229 196 207 222 180 220 146 210 109 226 79 193Z"/>
      <path fill="url(#jp-end)" d="M301 264Q296 235 310 231Q312 220 327 222Q342 213 350 225Q357 226 353 238Q372 227 378 248Q396 247 396 264Z"/>
      <path fill="url(#jp-track)" d="M319 188H334V231H321ZM374 188H387V250L375 230Z"/>
      <path fill="url(#jp-track)" d="M315 184H338L333 194H321ZM369 184H392L387 194H375Z"/>
      <path fill="url(#jp-bush)" d="M321 264Q315 232 330 222Q346 214 353 236Q375 227 379 249Q393 249 397 264Z"/>
      <path fill="var(--demo-shadow-4)" d="M260 162H420V175H260Z"/>
      <path fill="url(#jp-track)" d="M250 173H420V186H250Z"/>
      <path fill="none" stroke="#3e598b" strokeWidth="1" opacity=".7" d="M255 161H420M259 173H420"/>
      </g>
      <g className="jp-shinkansen ds-move demo-train">
      <path fill="#203150" d="M292 165H420V171H393L389 173H379L376 170H355L348 173H323L318 170Z"/>
      <path fill="#131d31" d="M323 169h25l-4 4h-16ZM381 169h20l-2 4h-17Z"/>
      <path fill="url(#jp-train)" d="M282 162C282 155 297 148 309 141Q321 132 334 131H420V166H291Z"/>
      <path fill="url(#jp-railblue)" d="M282 161H420V166H330Q321 166 319 170H307C297 169 287 167 282 161ZM316 154Q323 151 332 151H420V155Z"/>
      <path fill="url(#jp-window)" d="M298 146Q313 135 323 135Q334 134 330 139Q323 146 298 146Z"/>
      <path fill="#668bcc" d="M298 146 311 139Q309 143 303 146Z"/>
      <path fill="#486eb1" d="M352 131Q370 126 399 128L402 130H420V133ZM345 139v8h-3q-4-4 0-8ZM350 137h3v14h-3Z"/>
      <path stroke="#a8bfdc" strokeWidth=".8" d="M346 137v24M353 137v24"/>
      <rect x="357" y="139" width="63" height="11" rx="2.5" fill="#6887ba"/>
      <rect x="357" y="139.6" rx="2.2" width="12" height="9.8" fill="url(#jp-window)"/>
      <rect x="374" y="139.6" rx="2.2" width="10" height="9.8" fill="url(#jp-window)"/>
      <rect x="389" y="139.6" rx="2.2" width="10" height="9.8" fill="url(#jp-window)"/>
      <rect x="403" y="139.6" rx="2.2" width="8" height="9.8" fill="url(#jp-window)"/>
      <rect x="414" y="139.6" rx="2.2" width="8" height="9.8" fill="url(#jp-window)"/>
      <path fill="#cbdbeb" d="M295 157 316 154 294 160Z"/>
      <path stroke="#ffffff" strokeWidth=".65" d="M285 160H420" opacity=".74"/>
      </g>
      <g className="jp-sakura ds-move demo-branch">
      <path fill="url(#jp-branch)" d="M28 104Q42 85 62 76L102 51 144 28 109 50 70 78 54 85 31 106Z"/>
      <path fill="url(#jp-branch)" d="M29 105Q48 72 67 32Q60 57 53 68L43 88ZM59 78Q69 71 99 86L75 79ZM100 50Q120 47 139 52L158 60 140 54 120 53Z"/>
      <path fill="#775255" d="M138 51Q148 55 152 56L157 52 151 63 152 58 146 53Z"/>
      <g transform="translate(30 101) rotate(-7) scale(0.94)">
      <g className="ds-move demo-blossom" style={{ animationDelay: "0.00s" }}>
      <path transform="rotate(0)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(72)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(144)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(216)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(288)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <circle r="5" fill="#eb8b79" opacity=".4"/>
      <g stroke="#994b44" strokeWidth=".95" opacity=".89">
      <path d="M0 0-1-4M0 0l3-2M0 0l-4-1M0 0l2 3M0 0l-2 3"/>
      <circle r="1.7" fill="#bc574a" fillOpacity=".56"/>
      </g>
      </g>
      </g>
      <g transform="translate(50 64) rotate(-5) scale(1.07)">
      <g className="ds-move demo-blossom" style={{ animationDelay: "0.13s" }}>
      <path transform="rotate(0)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(72)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(144)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(216)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(288)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <circle r="5" fill="#eb8b79" opacity=".4"/>
      <g stroke="#dd8775" strokeWidth=".95" opacity=".89">
      <path d="M0 0-1-4M0 0l3-2M0 0l-4-1M0 0l2 3M0 0l-2 3"/>
      <circle r="1.7" fill="#bc574a" fillOpacity=".56"/>
      </g>
      </g>
      </g>
      <g transform="translate(100 50) rotate(2) scale(1)">
      <g className="ds-move demo-blossom" style={{ animationDelay: "0.26s" }}>
      <path transform="rotate(0)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(72)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(144)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(216)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(288)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <circle r="5" fill="#eb8b79" opacity=".4"/>
      <g stroke="#ec9681" strokeWidth=".95" opacity=".89">
      <path d="M0 0-1-4M0 0l3-2M0 0l-4-1M0 0l2 3M0 0l-2 3"/>
      <circle r="1.7" fill="#bc574a" fillOpacity=".56"/>
      </g>
      </g>
      </g>
      <g transform="translate(67 33) rotate(7) scale(0.73)">
      <g className="ds-move demo-blossom" style={{ animationDelay: "0.39s" }}>
      <path transform="rotate(0)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(72)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(144)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(216)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(288)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <circle r="5" fill="#eb8b79" opacity=".4"/>
      <g stroke="#a95849" strokeWidth=".95" opacity=".89">
      <path d="M0 0-1-4M0 0l3-2M0 0l-4-1M0 0l2 3M0 0l-2 3"/>
      <circle r="1.7" fill="#bc574a" fillOpacity=".56"/>
      </g>
      </g>
      </g>
      <g transform="translate(126 48) rotate(2) scale(0.62)">
      <g className="ds-move demo-blossom" style={{ animationDelay: "0.52s" }}>
      <path transform="rotate(0)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(72)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(144)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(216)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(288)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <circle r="5" fill="#eb8b79" opacity=".4"/>
      <g stroke="#ed7c73" strokeWidth=".95" opacity=".89">
      <path d="M0 0-1-4M0 0l3-2M0 0l-4-1M0 0l2 3M0 0l-2 3"/>
      <circle r="1.7" fill="#bc574a" fillOpacity=".56"/>
      </g>
      </g>
      </g>
      <g transform="translate(143 29) rotate(-2) scale(0.58)">
      <g className="ds-move demo-blossom" style={{ animationDelay: "0.65s" }}>
      <path transform="rotate(0)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(72)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(144)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(216)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(288)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <circle r="5" fill="#eb8b79" opacity=".4"/>
      <g stroke="#e3887e" strokeWidth=".95" opacity=".89">
      <path d="M0 0-1-4M0 0l3-2M0 0l-4-1M0 0l2 3M0 0l-2 3"/>
      <circle r="1.7" fill="#bc574a" fillOpacity=".56"/>
      </g>
      </g>
      </g>
      <g transform="translate(104 88) rotate(4) scale(0.76)">
      <g className="ds-move demo-blossom" style={{ animationDelay: "0.78s" }}>
      <path transform="rotate(0)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(72)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(144)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(216)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(288)" fill="url(#jp-rose)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <circle r="5" fill="#eb8b79" opacity=".4"/>
      <g stroke="#ff946e" strokeWidth=".95" opacity=".89">
      <path d="M0 0-1-4M0 0l3-2M0 0l-4-1M0 0l2 3M0 0l-2 3"/>
      <circle r="1.7" fill="#ffdb8d" fillOpacity=".56"/>
      </g>
      </g>
      </g>
      <g transform="translate(151 65) rotate(20) scale(0.28)">
      <g className="ds-move demo-blossom" style={{ animationDelay: "0.91s" }}>
      <path transform="rotate(0)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(72)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(144)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(216)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(288)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <circle r="5" fill="#eb8b79" opacity=".4"/>
      <g stroke="#994b44" strokeWidth=".95" opacity=".89">
      <path d="M0 0-1-4M0 0l3-2M0 0l-4-1M0 0l2 3M0 0l-2 3"/>
      <circle r="1.7" fill="#bc574a" fillOpacity=".56"/>
      </g>
      </g>
      </g>
      <g transform="translate(158 57) rotate(15) scale(0.23)">
      <g className="ds-move demo-blossom" style={{ animationDelay: "1.04s" }}>
      <path transform="rotate(0)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(72)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(144)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(216)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <path transform="rotate(288)" fill="url(#jp-bloom)" d="M0 1C-4-1-8-10-6-14Q-4-17-1.7-16.1L0-14.4 2-16.1Q4-17 6-14C8-9 3.5 0 0 1Z"/>
      <circle r="5" fill="#eb8b79" opacity=".4"/>
      <g stroke="#dd8775" strokeWidth=".95" opacity=".89">
      <path d="M0 0-1-4M0 0l3-2M0 0l-4-1M0 0l2 3M0 0l-2 3"/>
      <circle r="1.7" fill="#bc574a" fillOpacity=".56"/>
      </g>
      </g>
      </g>
      <g fill="url(#jp-bloom)" className="ds-move demo-petals">
      <path d="M84 27q-2-5 4-5 4 2-2 5ZM118 36q-1-6 5-8 5 6-5 8ZM21 73q0-4 4-4l1.5 4-3 2ZM37 37l4-3 2 4-4 2ZM70 55l3-3 3 2-3 3ZM73 74q3-4 7-2 4-5 8 1l-6 5ZM75 88q2-4 5-1 6 0 3 5-4 1-8-4ZM130 66q2-3 6 1-1 6-6-1M155 22l5-1-3 5ZM169 39l3-2 2 3-3 2ZM25 133l5-3 3 3-4 3Z"/>
      <path d="M55 101l5-2-2 4ZM144 64l5-2-2 5Z" opacity=".7"/>
      </g>
      </g>
      <g className="jp-friend-in-cap ds-move demo-jp-cap">
      <path fill="url(#jp-bag)" d="M0 210Q5 204 23 202L46 211 48 264H0Z"/>
      <path fill="none" stroke="#293957" strokeWidth="1.3" d="M1 228Q5 215 14 209M1 238l5 1"/>
      <path fill="url(#jp-sleeve)" d="M8 264Q10 225 21 205Q9 197 18 182Q21 164 57 172L82 179Q93 188 93 199Q105 206 105 224L116 264Z"/>
      <path fill="#243f71" d="M44 190Q68 210 55 246L48 264H76Q56 258 62 243Q73 210 55 195Z" opacity=".45"/>
      <path fill="url(#jp-blue)" d="M9 264Q12 222 26 204Q41 188 53 204Q68 223 51 264Z"/>
      <path fill="none" stroke="#314c80" strokeWidth="1.15" d="M15 263Q17 246 20 237M27 210Q44 194 54 223M24 263Q36 253 50 260M20 176q7-4 15 0M50 190l25 10 6 4 9-3M76 201l1 31M87 203l1 24"/>
      <path fill="#1f3457" d="M77 232h1v3h-1ZM88 226h1v3h-1Z"/>
      <path fill="url(#jp-strap)" d="M18 213C27 182 56 182 65 211C73 234 63 250 54 264H49C71 211 39 174 18 213ZM91 199Q99 211 99 235L105 227Q102 205 91 199Z"/>
      <path fill="url(#jp-bag)" d="M89 264Q87 250 93 245Q95 222 113 216Q114 201 132 203Q160 206 152 236L130 264Z"/>
      <path fill="url(#jp-space)" d="M94 244Q94 227 106 221L117 215 111 226 100 245Z"/>
      <path fill="#3e5f9a" d="M47 202Q60 214 56 234L50 252Q56 218 47 202Z"/>
      <path fill="url(#jp-neck)" d="M54 177Q63 163 62 151L89 166 81 190 82 196Q73 185 54 177Z"/>
      <path fill="#ffbf91" d="M54 177Q62 164 62 153L75 168Q77 178 82 183L81 191 82 196Q71 185 54 177Z"/>
      <path fill="url(#jp-face)" d="M65 128L96 119Q106 119 108 133Q112 140 108 149L113 155Q114 158 109 159Q107 175 102 179C97 183 79 175 70 167L64 157Z"/>
      <path fill="#e38558" opacity=".6" d="M74 137 105 124 103 120 73 126ZM106 148l4 7-1-5Z"/>
      <path d="M75 170Q80 174 87 176L83 184Q78 180 75 170" fill="#e57851" opacity=".64"/>
      <ellipse cx="93" cy="155" rx="12" ry="8" fill="url(#jp-blush)" opacity=".67"/>
      <path fill="url(#jp-hairshade)" d="M66 123Q87 110 105 119Q117 125 114 135L110 132 110 137Q107 128 104 123Q94 128 86 128Q87 134 80 139L78 146Q75 149 72 145L68 157 67 163 63 161 60 166 55 164 55 166 50 157Q40 160 43 154Q46 148 54 143Z"/>
      <path fill="url(#jp-skin)" d="M74 145Q69 136 64 142C57 148 66 160 71 156Z"/>
      <path d="M65 145q5-4 6 5M69 156l1.4 4" stroke="#e8875b" fill="none" strokeWidth="1.5"/>
      <path fill="#243046" d="M93 137C92 134 102 132 103 136Q104 138 100 137ZM107 138Q111 135 111 140L108 140ZM109 142Q111 142 109 146Z"/>
      <path fill="#fff5dc" d="M94 145Q98 142 101 145L100 148Q96 148 94 145Z"/>
      <ellipse cx="99.6" cy="145.7" rx="1.55" ry="2.35" fill="#3a3541"/>
      <path fill="none" stroke="#eb9365" strokeWidth="1" d="M104 157q4 3 7 1M94 145q1 2 3 2"/>
      <path fill="#803835" d="M93.5 159Q98 164 105 164Q104 171 99 168Q95 165 93.5 159Z"/>
      <path fill="#fffef9" d="M94 160Q101 163 105 163L104 165Q98 165 94 160Z"/>
      <path fill="url(#jp-cap)" d="M50 145C41 113 80 94 99 114Q74 132 50 145Z"/>
      <path fill="none" stroke="#5271b1" opacity=".56" d="M57 139Q51 121 62 111M78 122Q82 110 90 107"/>
      <path fill="#345591" d="M60 113Q61 108 67 110ZM93 123Q112 117 114 128Q128 120 124 113Q120 106 93 123Z"/>
      <path fill="url(#jp-brim)" d="M49 145C67 135 98 111 118 110Q124 110 125 115C118 110 109 121 88 127Q69 133 49 145Z"/>
      </g>
      <g className="jp-friend-with-glasses ds-move demo-jp-glasses">
      <path fill="url(#jp-bag)" d="M275 177Q302 177 304 197Q326 195 328 221L333 244 332 264H297Z"/>
      <path fill="none" stroke="#2a3957" strokeWidth="1.2" d="M294 183Q304 186 303 200M314 241l15-1M324 225l3 15"/>
      <path fill="url(#jp-blue)" d="M193 264Q191 208 211 196L228 186 256 171Q264 171 267 178C286 183 299 183 305 204Q315 234 315 264Z"/>
      <path fill="url(#jp-tee)" d="M229 185Q241 194 253 186L243 224 244 264 217 264Z"/>
      <path fill="none" stroke="#d2d5df" strokeWidth="1.5" d="M229 202q7 6 19 1"/>
      <path fill="url(#jp-back)" d="M230 183Q225 188 214 194Q210 210 211 227L229 223 230 211 226 185Z"/>
      <path fill="url(#jp-sleeve)" d="M230 181Q219 194 214 209L223 202 230 214Z"/>
      <path fill="url(#jp-blue)" d="M256 171Q265 171 266 181L265 205 252 199 242 210Z"/>
      <path fill="none" stroke="#36538b" strokeWidth="1.5" d="M217 206l6-4 7 10M244 208l8-9 12 5 2-22"/>
      <path fill="url(#jp-neck)" d="M220 175L230 188V196Q236 202 246 198L257 175 248 151Z"/>
      <path fill="#ffbe90" d="M248 151Q251 163 257 175L246 198Q235 202 230 196L231 189Q243 183 244 162Z"/>
      <path fill="url(#jp-sleeve)" d="M282 185Q306 193 309 222Q315 244 315 264H282Q282 249 276 220Q277 195 282 185Z"/>
      <path d="M281 261Q286 254 295 251M282 251Q273 213 285 201" fill="none" stroke="#304c82" opacity=".62"/>
      <path fill="url(#jp-strap)" d="M220 191Q210 201 212 227L207 230Q204 210 210 197ZM273 179L284 185Q265 207 282 251C263 232 260 200 273 179Z"/>
      <path fill="none" stroke="#1b2e4d" opacity=".5" strokeDasharray="2 8" d="M269 204Q266 220 276 240"/>
      <path fill="url(#jp-hair)" d="M204 163Q195 158 197 147Q190 151 189 143Q188 136 194 132Q190 126 194 120Q197 115 203 115Q208 104 222 108Q235 102 246 115Q259 114 261 129Q272 141 261 152Q258 160 256 157L252 157 243 162Z"/>
      <path fill="#ffba8b" d="M244 151L250 154Q251 161 254 168L245 169Z"/>
      <path fill="url(#jp-hairshade)" d="M195 139Q195 121 207 122Q208 112 222 118Q246 125 252 117Q254 131 242 141L253 154 245 163 203 155Z"/>
      <path fill="#e78058" d="M222 181Q237 173 244 166Q242 179 230 188Z"/>
      <path fill="url(#jp-face)" d="M201 140C201 132 205 126 211 126L217 124C222 131 226 135 235 133Q238 139 240 145L244 144C246 134 257 138 256 146Q254 155 249 156L244 169C241 177 228 186 221 183Q207 178 203 160Z"/>
      <path fill="#ef9768" d="M202 135Q206 126 212 129L217 126Q225 136 236 134L235 132Q224 134 217 123L207 126Z" opacity=".64"/>
      <path fill="url(#jp-blush)" d="M215 148h30v20h-30Z" opacity=".69"/>
      <path fill="none" stroke="#e68860" strokeWidth="1.3" d="M247 146q1-6 5-3M214 151q-1 8-3 9 1.8 2 4.2 1"/>
      <path fill="#293142" d="M218 138C217 135 224 132 228 136L228 138Q223 136 219 139ZM202 143Q206 136 210 141Q207 141 202 145Z"/>
      <g transform="rotate(-8 218 147)">
      <g fill="#f1f6ff" fillOpacity=".07" stroke="#29344b" strokeWidth="1.35">
      <rect x="200.6" y="141.7" width="9.4" height="15" rx="4.7"/>
      <rect x="217" y="139.5" width="13" height="17.1" rx="6.5"/>
      <path d="M210 146Q213 143 217 146M230 144H241M198 143H201" fill="none"/>
      </g>
      <ellipse cx="205.6" cy="149.5" rx="1.2" ry="2.5" fill="#2e2a37"/>
      <ellipse cx="223.2" cy="148" rx="1.6" ry="2.8" fill="#2e2a37"/>
      </g>
      <path fill="#783630" d="M212 166Q219 166 228 161C228 172 217 177 212 166Z"/>
      <path fill="#fffdf3" d="M213 166Q220 165 227 161L226 164Q221 168 215 168Z"/>
      <path fill="#f48e73" d="M217 171Q221 168 225 170Q221 174 217 171Z"/>
      </g>
      <g className="jp-friend-with-bun ds-move demo-jp-bun">
      <path fill="url(#jp-ivory)" d="M105 246Q118 205 129 209L144 206 166 205 187 210Q200 213 211 258L190 264H128L130 256Z"/>
      <path fill="#efcdb1" d="M129 263Q131 238 132 226Q139 236 132 264ZM142 211Q150 224 172 228L168 230Q151 229 142 211Z"/>
      <path fill="url(#jp-skin)" d="M143 207Q153 206 153 192L170 193 172 211Q168 222 164 222Q151 218 143 207Z"/>
      <path fill="url(#jp-neck)" d="M144 207Q154 205 154 193L169 190 172 209Q162 204 152 205Z"/>
      <path fill="url(#jp-strap)" d="M122 212Q136 201 143 216Q157 246 134 264H129Q148 226 129 210ZM174 209Q182 207 187 213L195 232H184Z"/>
      <path fill="url(#jp-hair)" d="M133 171Q119 169 120 161Q114 158 116 152Q117 146 123 145C122 136 131 130 139 134C147 131 152 142 151 146Z"/>
      <path fill="#212c40" d="M134 152Q128 139 138 143Q141 137 144 143L151 146Z"/>
      <path fill="url(#jp-hair)" d="M132 193Q118 188 126 170Q128 143 152 140Q179 136 186 156Q198 163 194 173Q202 183 195 190Q197 199 183 201L158 201Q142 207 132 193Z"/>
      <path fill="url(#jp-hairshade)" d="M128 168Q140 137 170 144L179 156 160 200Q138 208 129 192C140 201 142 199 139 194Q130 192 135 186Q128 183 128 168Z"/>
      <path fill="url(#jp-face)" d="M145 188C138 189 134 177 141 175Q144 173 147 177Q154 174 158 160C162 145 177 143 183 157Q191 166 191 178Q192 192 181 200Q173 206 159 199Q153 195 152 191L149 187Z"/>
      <path fill="url(#jp-skin)" d="M141 207Q154 206 154 192L172 200V209L176 211Q171 231 151 218Z"/>
      <path d="M159 199Q167 203 172 202V207Q165 207 159 199Z" fill="#ef885c"/>
      <ellipse fill="url(#jp-blush)" cx="164" cy="183" rx="13.5" ry="10"/>
      <ellipse fill="url(#jp-blush)" cx="185" cy="176" rx="7" ry="6"/>
      <path fill="none" stroke="#ef9469" strokeWidth="1.45" d="M141 180q2-3 5 2M177 169q1 4 4 7 0 3-3 2"/>
      <path fill="#273347" d="M157 166Q161 158 166 160Q168 161 166 162Q162 162 157 166ZM177 160C177 156 184 155 185 161Q181 158 177 160Z"/>
      <path d="M161 172q4-5 7-1M179 168q3-4 6-1" stroke="#342c39" strokeWidth="1.55" fill="none"/>
      <path fill="#813736" d="M167 183Q175 184 183 181C182 196 168 194 167 183Z"/>
      <path fill="#fffdf7" d="M168 183Q177 184 182 181L181 185Q175 187 169 185Z"/>
      <path fill="#f9896e" d="M170 190Q175 186 180 190Q175 195 170 190Z"/>
      <ellipse fill="none" cx="148" cy="192.4" rx="4" ry="4.55" stroke="#f3f6fd" strokeWidth="1.2"/>
      <path d="M135 160Q142 143 159 143M168 141Q178 143 182 150" stroke="#647289" strokeWidth=".55" fill="none" opacity=".37"/>
      </g>
      <g className="jp-folded-map">
      <path fill="url(#jp-paper)" d="M158 264L162 215 187 222 209 227 230 221 248 215 233 264Z"/>
      <path fill="url(#jp-map)" d="M158 264L162 215 187 222 177 264Z"/>
      <path fill="url(#jp-map)" d="M217 264L229 221 248 215 233 264Z"/>
      <path fill="url(#jp-water)" d="M158 240L182 245 203 252 222 246 240 241 233 264H158Z"/>
      <path fill="none" stroke="#f9f0db" strokeWidth="1.3" d="M162 216L187 222 209 228 229 222 248 216"/>
      <path stroke="#abc4e4" fill="none" strokeWidth="1.4" d="M187 222 177 264M209 228 200 264M229 222 217 264"/>
      <path fill="none" stroke="#fff2e0" strokeWidth=".98" d="M166 242L182 245 203 252 222 246 238 241"/>
      <path fill="#e5d1c7" opacity=".72" d="M172 233l4-1-1 5-3-1ZM230 237l6-4 2 4-4 3Z"/>
      <path fill="#fff0d8" opacity=".63" d="M190 231l8 4-2 6-7-3ZM213 234l7-3-1 5-8 2Z"/>
      </g>
      <g className="jp-hands">
      <path fill="url(#jp-warm)" d="M106 264L109 246Q120 247 131 254L127 264Z"/>
      <path fill="#f08457" d="M108 250L109 246Q120 245 132 254L130 256Q121 250 108 250Z"/>
      <path fill="url(#jp-skin)" d="M129 264Q142 261 145 249Q147 239 155 239L165 240Q169 240 168 245Q172 247 169 250Q170 253 167 255Q167 259 157 260L155 264Z"/>
      <path fill="none" stroke="#ec9061" strokeWidth="1.1" d="M155 246Q160 245 168 247M154 252Q160 250 168 252M157 257L165 256"/>
      <path fill="url(#jp-warm)" d="M233 264 234 259Q228 258 229 255 224 251 229 248 229 244 233 244L240 242Q244 241 243 246L242 254Q241 260 237 261L236 264Z"/>
      <path fill="none" stroke="#ed8b5a" strokeWidth="1.2" d="M229 248q4 2 12-1M229 254q6 1 11-1M233 258h4"/>
      </g>
    </svg>
  );
}
