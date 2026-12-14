/* Converted from app/assets/icons/apartment-4b-scene.svg, then given motion classes (see AGENTS.md, "Demo group cards"). */

/**
 * Apartment 4B: a smiling tenant beside a pair of keys, an apartment block and a potted plant, inline so its parts can move on hover (classes like `ds-move` are
 * animated in app/globals.css). The night sky shows on the light theme only; on
 * dark the card's navy stands in for it. Decorative: the card's title names it.
 */
export function ApartmentScene({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 408 279"
      preserveAspectRatio="xMidYMid slice"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      <defs>
      <linearGradient id="apt-sky" x2=".78" y2="1"><stop offset="0" stopColor="var(--demo-sky-1)"/><stop offset="1" stopColor="var(--demo-sky-2)"/></linearGradient>
      <linearGradient id="apt-cloud" x2=".1" y2="1"><stop offset="0" stopColor="var(--demo-cloud-1)"/><stop offset="0.5" stopColor="var(--demo-cloud-2)"/><stop offset="1" stopColor="var(--demo-cloud-3)"/></linearGradient>
      <linearGradient id="apt-bush" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="var(--demo-bush-1)"/><stop offset="1" stopColor="var(--demo-bush-2)"/></linearGradient>
      <linearGradient id="apt-hair" x2=".78" y2="1"><stop offset="0" stopColor="#4e576c"/><stop offset="0.5" stopColor="#333e53"/><stop offset="1" stopColor="#202a3f"/></linearGradient>
      <linearGradient id="apt-hairshade" x2=".78" y2="1"><stop offset="0" stopColor="#242e43"/><stop offset="0.5" stopColor="#374155"/><stop offset="1" stopColor="#232d40"/></linearGradient>
      <linearGradient id="apt-space" x1="1" y1="0" x2=".18" y2="1"><stop offset="0" stopColor="var(--demo-chair-1)"/><stop offset="0.5" stopColor="var(--demo-chair-2)"/><stop offset="1" stopColor="var(--demo-chair-3)"/></linearGradient>
      <linearGradient id="apt-skin" x2=".1" y2="1"><stop offset="0" stopColor="#ffc098"/><stop offset="0.5" stopColor="#ffb587"/><stop offset="1" stopColor="#ffc69a"/></linearGradient>
      <linearGradient id="apt-face" x2=".1" y2="1"><stop offset="0" stopColor="#ffbc94"/><stop offset="0.5" stopColor="#ffb789"/><stop offset="1" stopColor="#ffc799"/></linearGradient>
      <linearGradient id="apt-neck" x2=".1" y2="1"><stop offset="0" stopColor="#d46947"/><stop offset="0.5" stopColor="#ffad7e"/><stop offset="1" stopColor="#ffd0a4"/></linearGradient>
      <linearGradient id="apt-warm" x2=".1" y2="1"><stop offset="0" stopColor="#ee8961"/><stop offset="0.5" stopColor="#ffb47e"/><stop offset="1" stopColor="#ffc494"/></linearGradient>
      <radialGradient id="apt-blush"><stop offset="0" stopColor="#fa8657" stopOpacity="0.7"/><stop offset="0.5" stopColor="#fa8e63" stopOpacity="0.42"/><stop offset="1" stopColor="#fca773" stopOpacity="0"/></radialGradient>
      <linearGradient id="apt-ivory" x2=".78" y2="1"><stop offset="0" stopColor="#fff2de"/><stop offset="0.5" stopColor="#fbe6d7"/><stop offset="1" stopColor="#f8d8bd"/></linearGradient>
      <linearGradient id="apt-apartment-wall" x2=".85" y2="1"><stop offset="0%" stopColor="#34548d"/><stop offset="50%" stopColor="#5479be"/><stop offset="100%" stopColor="#405c9b"/></linearGradient>
      <linearGradient id="apt-apartment-side" x2="0" y2="1"><stop offset="0%" stopColor="#4f74b9"/><stop offset="50%" stopColor="#365385"/><stop offset="100%" stopColor="#253d64"/></linearGradient>
      <linearGradient id="apt-apartment-cream" x2="1" y2="0"><stop offset="0%" stopColor="#fff1d7"/><stop offset="50%" stopColor="#e5cbb6"/><stop offset="100%" stopColor="#dec7b5"/></linearGradient>
      <linearGradient id="apt-apartment-roof" x2=".85" y2="1"><stop offset="0%" stopColor="#638bdd"/><stop offset="100%" stopColor="#a3c1ee"/></linearGradient>
      <linearGradient id="apt-apartment-windows" x2=".85" y2="1"><stop offset="0%" stopColor="#ffb976"/><stop offset="50%" stopColor="#ffd097"/><stop offset="100%" stopColor="#ffb16c"/></linearGradient>
      <linearGradient id="apt-apartment-balcony" x2="1" y2="0"><stop offset="0%" stopColor="#1e3359"/><stop offset="50%" stopColor="#395681"/><stop offset="100%" stopColor="#16284a"/></linearGradient>
      <linearGradient id="apt-apartment-hedge" x2=".85" y2="1"><stop offset="0%" stopColor="#456f8b"/><stop offset="100%" stopColor="#223b5c"/></linearGradient>
      <linearGradient id="apt-apartment-leaf" x2=".85" y2="1"><stop offset="0%" stopColor="#477e8e"/><stop offset="50%" stopColor="#33606f"/><stop offset="100%" stopColor="#1e3953"/></linearGradient>
      <linearGradient id="apt-apartment-leaf2" x2="0" y2="1"><stop offset="0%" stopColor="#497f8a"/><stop offset="100%" stopColor="#27506a"/></linearGradient>
      <linearGradient id="apt-apartment-pot" x2="1" y2="0"><stop offset="0%" stopColor="#ffeeda"/><stop offset="50%" stopColor="#f9dfc9"/><stop offset="100%" stopColor="#ffead9"/></linearGradient>
      <linearGradient id="apt-apartment-rim" x2="0" y2="1"><stop offset="0%" stopColor="#fce7d0"/><stop offset="50%" stopColor="#ffeede"/><stop offset="100%" stopColor="#eec8a3"/></linearGradient>
      <linearGradient id="apt-keys-key" x2=".85" y2="1"><stop offset="0%" stopColor="var(--demo-key-1)"/><stop offset="50%" stopColor="var(--demo-key-2)"/><stop offset="100%" stopColor="var(--demo-key-3)"/></linearGradient>
      <linearGradient id="apt-keys-metal" x2="1" y2="0"><stop offset="0%" stopColor="var(--demo-blade-1)"/><stop offset="33%" stopColor="var(--demo-blade-2)"/><stop offset="67%" stopColor="var(--demo-blade-3)"/><stop offset="100%" stopColor="var(--demo-blade-4)"/></linearGradient>
      <linearGradient id="apt-keys-steel" x2=".85" y2="1"><stop offset="0%" stopColor="var(--demo-ring-1)"/><stop offset="33%" stopColor="var(--demo-ring-2)"/><stop offset="67%" stopColor="var(--demo-ring-3)"/><stop offset="100%" stopColor="var(--demo-ring-4)"/></linearGradient>
      <linearGradient id="apt-dusk" x2=".65" y2=".72"><stop stopColor="var(--demo-dusk-1)"/><stop offset="1" stopColor="var(--demo-dusk-2)"/></linearGradient>
      </defs>
      <rect className="theme-show-light" width="408" height="279" fill="url(#apt-sky)"/>
      <g className="apt-night">
      <path fill="url(#apt-cloud)" d="M30 269Q-7 223 37 199C-13 133 39 64 108 87C108 49 153 48 175 71L201 105C226-1 389 4 391 118Q392 157 361 189Q397 195 396 232Q397 256 385 266L174 263Z"/>
      <path fill="url(#apt-dusk)" d="M12 232Q13 209 38 199C-20 118 60 59 128 91Q159 108 159 147Q184 136 218 163L254 260 33 266Z"/>
      <path fill="url(#apt-bush)" d="M128 263Q129 229 165 228Q169 216 178 221Q181 215 190 216Q186 209 192 204Q199 194 203 198Q207 195 222 205L248 264Z" transform="translate(0 18) scale(1 .93)"/>
      <path fill="var(--demo-shadow-2)" opacity=".65" d="M29 261Q158 264 239 264L380 267L326 274H30Z"/>
      </g>
      <g className="apt-apartment-building" transform="translate(204 58.5) scale(1.214 1.19)">
      <path d="M11 26 99 9 135 16L138 24Q145 42 143 70V171L11 172Z" fill="url(#apt-apartment-wall)"/>
      <path d="M96 10 135 16 138 24Q145 42 143 70V173H97Z" fill="url(#apt-apartment-side)"/>
      <path d="M92 11 110 14V173H92Z" fill="url(#apt-apartment-cream)"/>
      <path fill="#fff0d9" d="M92 12h3v160h-3Z"/>
      <path fill="#253e6d" d="M24 172V139H36V172M24 123V88h12v35M24 71V37l12 2v30"/>
      <path fill="#16294e" opacity=".27" d="M16 28 92 12V17L36 34 16 33ZM20 79 92 69V74L36 83ZM20 131 92 127V132L36 137Z"/>
      <path fill="#6288d6" d="M6 24 96 7 135 17 138 24 96 12 6 30Z"/>
      <path fill="url(#apt-apartment-roof)" d="M17 21 39 17V15L96 3V12L17 27Z"/>
      <path fill="#4668af" d="M96 3 135 16 138 24 96 12Z"/>
      <path fill="#354f82" stroke="#243f70" strokeWidth="1" d="M121 32 133 35V56L121 53Z"/>
      <g stroke="#2a4673" strokeWidth="1.5">
      <path fill="url(#apt-apartment-windows)" d="M48 34 86 28V54L48 60Z"/>
      <path d="M67 31V57"/>
      <path stroke="#ffe0b7" opacity=".55" strokeWidth=".9" d="M52 44l9-9M72 38l7-7"/>
      </g>
      <g stroke="#2a4673" strokeWidth="1.5">
      <path fill="url(#apt-apartment-windows)" d="M48 87 86 84V120L48 123Z"/>
      <path d="M67 85.5V121.5"/>
      <path stroke="#ffe0b7" opacity=".55" strokeWidth=".9" d="M52 97l9-9M72 94l7-7"/>
      </g>
      <g stroke="#2a4673" strokeWidth="1.5">
      <path fill="url(#apt-apartment-windows)" d="M48 139 86 139V161L48 161Z"/>
      <path d="M67 139V161"/>
      <path stroke="#ffe0b7" opacity=".55" strokeWidth=".9" d="M52 149l9-9M72 149l7-7"/>
      </g>
      <g transform="translate(0 0) skewY(-6)">
      <path fill="url(#apt-apartment-cream)" d="M20 75h68l8 2v6l-8-2H20Z"/>
      <path fill="#fff0db" d="M20 75H88v6H20Z"/>
      <path fill="#b0bcd3" d="M88 75l8 2v6l-8-2Z"/>
      <rect x="47" y="62" width="39" height="13" fill="#3a5a77"/>
      <g fill="none" stroke="url(#apt-apartment-balcony)" strokeWidth="1.4">
      <path d="M21 74V59H88L96 61V77L88 74H21ZM88 59V74"/>
      <path stroke="#263c60" d="M26.5 59V74"/>
      <path stroke="#263c60" d="M32.1 59V74"/>
      <path stroke="#263c60" d="M37.7 59V74"/>
      <path stroke="#263c60" d="M43.3 59V74"/>
      <path stroke="#263c60" d="M48.9 59V74"/>
      <path stroke="#263c60" d="M54.5 59V74"/>
      <path stroke="#263c60" d="M60.1 59V74"/>
      <path stroke="#263c60" d="M65.7 59V74"/>
      <path stroke="#263c60" d="M71.3 59V74"/>
      <path stroke="#263c60" d="M76.9 59V74"/>
      <path stroke="#263c60" d="M82.5 59V74"/>
      </g>
      </g>
      <g transform="translate(0 54) skewY(-2)">
      <path fill="url(#apt-apartment-cream)" d="M20 75h68l8 2v6l-8-2H20Z"/>
      <path fill="#fff0db" d="M20 75H88v6H20Z"/>
      <path fill="#b0bcd3" d="M88 75l8 2v6l-8-2Z"/>
      <g fill="none" stroke="url(#apt-apartment-balcony)" strokeWidth="1.4">
      <path d="M21 74V59H88L96 61V77L88 74H21ZM88 59V74"/>
      <path stroke="#263c60" d="M26.5 59V74"/>
      <path stroke="#263c60" d="M32.1 59V74"/>
      <path stroke="#263c60" d="M37.7 59V74"/>
      <path stroke="#263c60" d="M43.3 59V74"/>
      <path stroke="#263c60" d="M48.9 59V74"/>
      <path stroke="#263c60" d="M54.5 59V74"/>
      <path stroke="#263c60" d="M60.1 59V74"/>
      <path stroke="#263c60" d="M65.7 59V74"/>
      <path stroke="#263c60" d="M71.3 59V74"/>
      <path stroke="#263c60" d="M76.9 59V74"/>
      <path stroke="#263c60" d="M82.5 59V74"/>
      </g>
      </g>
      <path fill="url(#apt-apartment-hedge)" d="M-9 172Q-13 163-4 161Q-5 155 0 155Q1 149 8 150Q13 146 18 151Q24 150 25 156Q32 155 31 162Q39 163 36 172ZM67 174Q66 165 77 163Q77 155 86 156Q95 141 109 153Q118 145 129 155Q143 150 145 162Q154 161 153 174Z"/>
      </g>
      <g className="apt-apartment-plant" transform="translate(296.5 144) scale(1.157 1.146)">
      {/* Leaves, their stems and veins sway together; the pot stays put. */}
      <g className="ds-move demo-leaves">
      <g fill="url(#apt-apartment-leaf)">
      <path d="M39 80C37 42 6 48 5 17Q37 21 39 80Z"/>
      <path d="M42 56C27 38 46 6 60 0Q67 36 42 56Z"/>
      <path d="M45 71C50 42 71 26 86 30Q91 31 84 40C70 57 56 49 45 71Z" fill="url(#apt-apartment-leaf2)"/>
      <path d="M37 84C29 71 10 74 1 55C23 49 33 62 37 84Z" fill="url(#apt-apartment-leaf2)"/>
      <path d="M47 82Q64 49 84 65Q71 75 60 74Q52 74 47 82Z"/>
      </g>
      <g stroke="#224457" fill="none" strokeWidth="1.5" opacity=".69">
      <path d="M39 86C40 61 27 36 9 21M43 86Q36 50 55 12M46 84Q44 54 81 33M37 85Q29 66 8 58M48 82Q56 67 76 64"/>
      </g>
      <g fill="none" stroke="#6196a0" strokeWidth=".9" opacity=".45">
      <path d="M45 36 55 26M48 26l-2-7M57 50l14-7M27 45l-10-6M26 68l-2-6"/>
      </g>
      </g>
      <path fill="url(#apt-apartment-pot)" d="M23 85H66L62 111Q62 113 59 113H30Q27 113 27 111Z"/>
      <path fill="#ebbe94" d="M23 87H66L65 92Q43 91 24 91Z"/>
      <rect fill="url(#apt-apartment-rim)" x="22" y="81" width="45" height="9.3" rx="1.8"/>
      </g>
      <g className="ds-move demo-keys">
      <g className="apt-key-ring" transform="translate(110.7 27) scale(1.187 1.164)">
      <g transform="rotate(29 29 42)">
      <path fill="url(#apt-keys-metal)" d="M22 48h14v12h-2v7h-2v5h-2v5h2v5l-5 5-4-3-1-4Z"/>
      <path d="M26 52V82" stroke="var(--demo-groove)" strokeWidth="1.5"/>
      <path fill="url(#apt-keys-key)" fillRule="evenodd" d="M29 28C45 27 48 54 36 55H23C11 54 14 28 29 28ZM29 34a3.4 3.4 0 1 0 .01 0"/>
      <path d="M18 48q-2-13 9-18" fill="none" stroke="#edf5ff" strokeWidth="1.1"/>
      <path d="M21 54h15" stroke="var(--demo-groove)" strokeWidth="1.2"/>
      </g>
      <path d="M31 36C14 27 20 3 38 3Q55 3 55 21" fill="none" stroke="url(#apt-keys-steel)" strokeWidth="3.5"/>
      <g transform="rotate(-17 47 42)">
      <path fill="url(#apt-keys-metal)" d="M41 51h12v12h-2v18l1 2-5 6-5-5v-4h-2v-6h2v-4h-2v-5h-2v-6h3Z"/>
      <path d="M47 55V86" stroke="var(--demo-groove)" strokeWidth="1.6"/>
      <path fill="url(#apt-keys-key)" fillRule="evenodd" d="M47 28C65 28 67 56 54 56H41C27 56 29 28 47 28ZM47 33a3.7 3.7 0 1 0 .01 0"/>
      <path d="M34 46Q34 31 47 29" fill="none" stroke="#eff7ff" strokeWidth="1.2"/>
      <path d="M40 55h14" stroke="var(--demo-groove)" strokeWidth="1"/>
      </g>
      <path d="M38 3C59 3 61 29 46 36" fill="none" stroke="url(#apt-keys-steel)" strokeWidth="3.5"/>
      <path d="M24 12Q30 1 43 4" fill="none" stroke="#f7fbff" strokeWidth="1.1"/>
      </g>
      </g>
      <path className="ds-move demo-spark" fill="none" stroke="#5789ef" strokeWidth="4.7" d="M76 48.5 89.5 53M87.5 29.5 97.6 42M107 22 110 36.5"/>
      <g className="apt-tenant ds-move demo-tenant">
      <g className="apt-chair">
      <path fill="url(#apt-space)" d="M30 273C25 253 13 229 29 225Q45 218 72 231L62 273Z"/>
      <path fill="none" stroke="#324f80" strokeWidth="1.1" opacity=".56" d="M30 272Q20 237 25 232Q31 225 49 228"/>
      </g>
      <g className="apt-cream-shirt">
      <path fill="url(#apt-ivory)" d="M37 254C42 231 45 210 61 203Q69 198 84 201L108 201Q133 200 142 204C152 209 155 223 164 237L145 247 136 273.5H60L45 258Z"/>
      <path fill="#efc7a8" d="M37 254Q50 246 74 256Q68 261 45 258ZM147 245L153 240 164 237 161 241Z"/>
      <path fill="#ffeede" d="M47 218Q57 200 77 201L84 206Q91 224 108 225Q118 225 123 215Q119 232 107 234Q78 234 73 219Z" opacity=".53"/>
      <path fill="none" stroke="#e8bda0" opacity=".62" strokeWidth="1.1" d="M64 212Q78 222 75 256M75 244l2-9M84 210C92 227 114 232 124 215M145 217Q143 223 146 229"/>
      <path fill="none" stroke="#fff9e8" opacity=".75" strokeWidth="1.8" d="M81 203Q93 224 109 221Q119 220 121 210"/>
      <path fill="url(#apt-warm)" d="M44 252Q60 248 73.5 257L74.5 273.5H47Z"/>
      <path fill="#ed8458" opacity=".57" d="M44 251Q60 248 73.5 256L74 259Q58 251 45 256Z"/>
      <path fill="url(#apt-neck)" d="M154 240Q160 237 162 238Q169 253 167 267L143 248Z"/>
      </g>
      <g className="apt-hair-bun">
      <path fill="url(#apt-hair)" d="M65 160C57 167 48 165 47 157C36 155 38 141 48 136C44 125 57 114 67 120C76 118 81 127 80 134Z"/>
      <path fill="url(#apt-hairshade)" d="M63 159Q49 158 50 152C43 151 43 139 51 138Q54 126 62 125L65 126Q54 127 56 142Q61 148 66 145Z" opacity=".53"/>
      <path fill="none" stroke="#59637a" opacity=".48" strokeWidth="1.2" d="M42 146Q43 158 56 151M52 125Q59 116 68 124"/>
      <path fill="#222d43" d="M64 142Q57 133 65 131L69 128 76 136Z"/>
      <path fill="url(#apt-hair)" d="M60 156C60 128 94 111 120 125Q126 128 130 139C143 144 146 156 139 166Q140 182 124 188L111 200Q102 206 83 199Q73 200 70 193Q65 193 63 188Q55 188 55 180Q53 169 60 156Z"/>
      <path fill="url(#apt-hairshade)" d="M59 154Q72 123 99 122Q111 121 116 130L92 154Q78 159 85 177Q102 193 92 198Q79 205 71 194Q78 197 80 194Q64 192 64 181C57 178 68 168 59 154Z" opacity=".82"/>
      <path fill="none" stroke="#555e72" opacity=".5" d="M74 144Q87 126 105 131M98 122Q109 125 115 131M80 150Q87 141 90 139"/>
      </g>
      <path fill="url(#apt-skin)" d="M83 201Q97 201 91 181L125 183 120 205 121 210Q115 226 96 217Q85 211 83 201Z"/>
      <path fill="#e68054" opacity=".74" d="M98 184L124 186 118 205Q106 203 102 195Z"/>
      <g className="apt-face">
      <path fill="url(#apt-face)" d="M86 170C95 165 94 151 98 141Q102 130 112 130C123 130 127 136 132 150C141 163 142 177 134 187Q127 198 114 197Q101 195 94 188L87 184C80 185 72 178 75 171Q78 163 86 170Z"/>
      <path fill="#e38d68" opacity=".52" d="M91 166Q96 154 98 144Q105 128 118 132Q112 127 103 132Q96 137 95 149Z"/>
      <path fill="url(#apt-face)" d="M88 171Q85 166 80 167Q73 169 75 176Q82 187 89 181Z"/>
      <path d="M78 173Q81 168 85 176M83 175l1.5 3" fill="none" stroke="#e6865f" strokeWidth="1.3"/>
      <ellipse cx="104" cy="172" rx="14.5" ry="10.5" fill="url(#apt-blush)" transform="rotate(-24 104 172)"/>
      <ellipse cx="131" cy="163" rx="8" ry="8.5" fill="url(#apt-blush)"/>
      <path d="M97 154Q98 146 104 144.5C107 143.8 109 146 107 147.6Q102 147.7 97 154ZM119 143C119 138.5 126 138.5 128 143Q123 141.6 121 143.4Q120 144 119 143Z" fill="#263044"/>
      <g fill="none">
      <path stroke="#313244" strokeWidth="1.7" d="M102.5 160Q106.5 154 111 158M124 154Q126.6 149.4 130.5 152"/>
      <path stroke="#e58559" strokeWidth="1.3" d="M120 154Q121 157 126 161Q129 165 123.5 166"/>
      </g>
      <path fill="#783d37" d="M111 173Q121 174 130 168C130 185 114 186 111 173Z"/>
      <path fill="#fffef5" d="M112 173Q121 173 129 169L127.5 172Q123 175.5 114 175Z"/>
      <path fill="#fa8a73" d="M115 179Q120 175 128 177Q124 185 115 179Z"/>
      <ellipse fill="none" stroke="#fff8ee" strokeWidth="1.25" transform="rotate(-19 87.8 187)" cx="87.8" cy="187" rx="4.25" ry="5.1"/>
      </g>
      <g className="apt-resting-hand">
      <path fill="url(#apt-skin)" d="M119 207Q116 200 123 194Q137 183 138 176L138 165Q141 164 142 168Q146 166 146 173L149 183C148 191 143 195 137 201Q134 207 143 222L164 254Q170 264 165.7 273.5H145Q135 266 131 248Z"/>
      <path fill="url(#apt-warm)" d="M118 206Q117 200 122 194Q134 184 137 178L139 173 139 181Q137 185 130 190Q120 198 121 208Z"/>
      <path d="M116 207Q117 199 120 195M124 201C126 192 133 189 137 182L139 173Q142 172 143 182M138 166Q145 168 145 182M143 168Q145 168 148 180M153 239Q165 254 166 259" stroke="#e58b5f" fill="none" strokeWidth="1.12"/>
      <path d="M136 203Q135 215 148 230" stroke="#ffe1b9" fill="none" strokeWidth=".95" opacity=".75"/>
      </g>
      </g>
    </svg>
  );
}
