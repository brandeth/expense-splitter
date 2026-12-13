import { cn } from "@/lib/cn";

/**
 * The landing hero: three friends splitting a ₱2,400.00 dinner three ways.
 * Converted from the SVG drawing; its brand colors come from the --ill-*
 * palette in app/globals.css, so it follows light and dark. Skin, hair and
 * food keep their own colors.
 */
export function DinnerSplit({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 634 450"
      role="img"
      aria-label="Three friends splitting a ₱2,400.00 dinner: ₱800.00 each for You, Mia and Kean."
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("illustration dinner-split", className)}
    >
      <defs>
        <linearGradient id="ds-mist" x2=".8" y2="1"><stop offset="0%" stopColor="var(--ill-mist)"/><stop offset="50%" stopColor="color-mix(in oklab, var(--ill-mist) 55%, var(--ill-paper))"/><stop offset="100%" stopColor="var(--ill-mist)"/></linearGradient>
        <linearGradient id="ds-paper" x2=".8" y2="1"><stop offset="0%" stopColor="var(--ill-paper)"/><stop offset="100%" stopColor="var(--ill-paper)"/></linearGradient>
        <linearGradient id="ds-lilac" x2=".8" y2="1"><stop offset="0%" stopColor="var(--ill-tint-2)"/><stop offset="100%" stopColor="var(--ill-tint-3)"/></linearGradient>
        <linearGradient id="ds-dark" x2=".8" y2="1"><stop offset="0%" stopColor="#4a5263"/><stop offset="50%" stopColor="#363d4c"/><stop offset="100%" stopColor="#2a303c"/></linearGradient>
        <linearGradient id="ds-fringe" x2=".8" y2="1"><stop offset="0%" stopColor="#2a303c"/><stop offset="100%" stopColor="#454c5c"/></linearGradient>
        <linearGradient id="ds-skin" x2=".8" y2="1"><stop offset="0%" stopColor="#ffcc9e"/><stop offset="50%" stopColor="#ffb483"/><stop offset="100%" stopColor="#ffc699"/></linearGradient>
        <linearGradient id="ds-hand" x2=".8" y2="1"><stop offset="0%" stopColor="#ffd1a4"/><stop offset="100%" stopColor="#ffbb8d"/></linearGradient>
        <linearGradient id="ds-warm" x2=".25" y2="1"><stop offset="0%" stopColor="#ee875d"/><stop offset="50%" stopColor="#ffb784"/><stop offset="100%" stopColor="#ffd0a4"/></linearGradient>
        <linearGradient id="ds-neck" x2=".25" y2="1"><stop offset="0%" stopColor="#a9423b"/><stop offset="50%" stopColor="#e57a55"/><stop offset="100%" stopColor="#ffbe8c"/></linearGradient>
        <linearGradient id="ds-shirt" x2=".8" y2="1"><stop offset="0%" stopColor="#fcf0e5"/><stop offset="100%" stopColor="#ffead8"/></linearGradient>
        <linearGradient id="ds-fold" x2=".25" y2="1"><stop offset="0%" stopColor="#e4b9a6"/><stop offset="100%" stopColor="#fff3e8"/></linearGradient>
        <linearGradient id="ds-cap" x2=".8" y2="1"><stop offset="0%" stopColor="var(--ill-tint-2)"/><stop offset="50%" stopColor="var(--ill-tint-2)"/><stop offset="100%" stopColor="var(--ill-tint-3)"/></linearGradient>
        <linearGradient id="ds-bill" x2=".8" y2="1"><stop offset="0%" stopColor="var(--ill-tint-3)"/><stop offset="100%" stopColor="var(--ill-deep)"/></linearGradient>
        <linearGradient id="ds-hood" x2=".8" y2="1"><stop offset="0%" stopColor="var(--ill-deeper)"/><stop offset="50%" stopColor="var(--ill-deep)"/><stop offset="100%" stopColor="var(--ill-deeper)"/></linearGradient>
        <linearGradient id="ds-sleeve" x2=".8" y2="1"><stop offset="0%" stopColor="var(--ill-deeper)"/><stop offset="50%" stopColor="var(--ill-deep)"/><stop offset="100%" stopColor="var(--ill-deeper)"/></linearGradient>
        <linearGradient id="ds-lavender" x2="1" y2=".18"><stop offset="0%" stopColor="var(--ill-deep)"/><stop offset="50%" stopColor="var(--ill-tint-3)"/><stop offset="100%" stopColor="var(--ill-deep)"/></linearGradient>
        <linearGradient id="ds-cuff" x2=".8" y2="1"><stop offset="0%" stopColor="var(--ill-tint-3)"/><stop offset="100%" stopColor="var(--ill-deep)"/></linearGradient>
        <linearGradient id="ds-tee" x2=".8" y2="1"><stop offset="0%" stopColor="#e3e8f0"/><stop offset="50%" stopColor="#fff"/><stop offset="100%" stopColor="#f8fafc"/></linearGradient>
        <linearGradient id="ds-phone" x2=".8" y2="1"><stop offset="0%" stopColor="#3b4150"/><stop offset="100%" stopColor="#22262f"/></linearGradient>
        <linearGradient id="ds-table" x2="1" y2=".18"><stop offset="0%" stopColor="var(--ill-tint-2)"/><stop offset="33%" stopColor="var(--ill-tint-1)"/><stop offset="67%" stopColor="var(--ill-tint-2)"/><stop offset="100%" stopColor="var(--ill-mist)"/></linearGradient>
        <linearGradient id="ds-cup" x2="1" y2=".18"><stop offset="0%" stopColor="var(--ill-deep)"/><stop offset="50%" stopColor="var(--ill-tint-3)"/><stop offset="100%" stopColor="var(--ill-deep)"/></linearGradient>
        <linearGradient id="ds-seat" x2=".8" y2="1"><stop offset="0%" stopColor="var(--ill-tint-3)"/><stop offset="100%" stopColor="var(--ill-tint-2)"/></linearGradient>
        <radialGradient id="ds-cheek"><stop stopColor="#ff805c" stopOpacity=".68"/><stop offset="1" stopColor="#ff805c" stopOpacity="0"/></radialGradient>
        <radialGradient id="ds-glow"><stop stopColor="var(--ill-paper)" stopOpacity=".75"/><stop offset="1" stopColor="var(--ill-paper)" stopOpacity="0"/></radialGradient>
        <g id="ds-tick"><circle r="7.65" fill="var(--ill-success-bg)"/><path d="m-3 0 2 2.5L3.7-2.9" stroke="var(--ill-success)" strokeWidth="1.5" fill="none"/></g>
        <g id="ds-avatar"><circle r="10.65" fill="url(#ds-lilac)"/><path fill="currentColor" d="M-7 8Q-5 5-2 5H2Q6 5 7 8A10.65 10.65 0 0 1-7 8"/><path fill="#fff" d="M-2 2v3q2 2 4 0V2M-4-2C-5 6 5 6 4-2V-5H-4Z"/><path fill="#dfe6f5" d="M-2 2.4q2 1.8 4 0V4q-2 1-4-1"/></g>
        <g id="ds-zero"><rect x="1.1" y="-10.35" width="7.1" height="10.35" rx="3.55"/></g>
        <path id="ds-peso" strokeWidth="1.55" d="M2.1 0v-10.65H5.6a3.6 3.6 0 0 1 0 7.2H2.1M0-8.25h10.5M0-5.8h10.5"/>
        <g id="ds-cents"><path d="M.8-.32v.3"/><use href="#ds-zero" x="3.5"/><use href="#ds-zero" x="14"/></g>
        <g id="ds-share" fill="none" stroke="var(--ill-ink)" strokeWidth="1.8" transform="scale(.704)">
        <use href="#ds-peso"/><path d="M16.8-5.5c-4.3 0-4.3-5 0-5s4.3 5 0 5c-5 0-5 5.65 0 5.65s5-5.65 0-5.65Z"/>
        <use href="#ds-zero" x="22.2"/><use href="#ds-zero" x="32.7"/><use href="#ds-cents" x="43.4"/>
        </g>
        <clipPath id="ds-seated"><path d="M0 0H634V427H606Q578 431 464 432C358 434 296 447 180 446Q63 445 29 434Q22 432 23 425H0Z"/></clipPath>
        </defs>
        <g className="ds-enter ds-enter-stage">
        <path fill="url(#ds-mist)" d="M86 413C70 370 119 292 101 250 78 185 123 116 203 98 281 80 321 97 380 108S430 120 460 112C536 96 594 158 571 225 559 260 580 276 595 305L565 420Z"/>
        <ellipse cx="217" cy="251" rx="146" ry="151" fill="url(#ds-glow)"/><ellipse cx="517" cy="292" rx="115" ry="149" fill="url(#ds-glow)"/>
        </g>
        <g>
        <g className="ds-enter ds-enter-sparks" fill="none" stroke="var(--ill-line)" strokeWidth="4.6">
        <path className="ds-spark" data-stagger="0" d="m445 52 4.1-13.8"/>
        <path className="ds-spark" data-stagger="90" d="M457.5 60l12.5-11.6"/>
        <path className="ds-spark" data-stagger="180" d="M463.7 72.5l13-1.5"/>
        </g>
        <g className="ds-enter ds-enter-bubble">
        <g className="ds-move ds-bubble">
        <g transform="matrix(1 -.098 .14 1 205 38)">
        <path fill="url(#ds-paper)" stroke="var(--ill-edge)" strokeWidth="2.1" d="M19 0H190Q208 0 208 19V158Q208 177 189 177H147Q133 194 127 198Q123 201 122 195L120 177H19Q0 177 0 158V19Q0 0 19 0Z"/>
        <path fill="var(--ill-mist)" opacity=".6" d="M1.5 74V19Q1.5 1.5 19 1.5H190Q206.5 1.5 206.5 19V74Z"/>
        <path stroke="var(--ill-edge)" strokeWidth="1.15" d="M18 74H190"/>
        <g fill="none" stroke="var(--ill-tint-3)" strokeWidth="2.5">
        <path fill="var(--ill-paper)" d="M32 20H61Q64 20 64 23V60Q62 63 58 59L56 58 51 61 46 58 41 61 36 58Q29 64 29 59V23Q29 20 32 20Z"/>
        <path d="M37 31H56M37 39H56M37 47H49"/>
        </g>
        <g fill="none" stroke="var(--ill-ink)" strokeWidth="1.38" transform="translate(84 33)">
        <path d="M1 0v-8.3h2.5c5.8 0 5.8 8.3 0 8.3ZM10 0v-5.8m0-2.4v-.2M13 0v-5.8m0 2.6c0-3.6 4.8-3.9 4.8-.5V0M20.5 0v-5.8m0 2.6c0-3.6 4.8-3.9 4.8-.5V0M32.6-1.1C31.3.9 27.4.3 27.4-3c0-3.9 5.4-4.2 5.4.2h-5.3M35.2 0v-5.8m0 2.7q.4-2.8 2.9-2.8"/>
        </g>
        <g transform="translate(84 56)" stroke="var(--ill-ink)" strokeWidth="2.24" fill="none">
        <use href="#ds-peso" strokeWidth="1.65"/>
        <path d="M13-7.8C13.5-11.9 20-11.2 20-8c0 3-6.7 4.8-6.9 8H20M24-.7l-.9 3.3M33.8 0v-10.35H33l-5.4 7.2h8.3"/>
        <use href="#ds-zero" x="37"/><use href="#ds-zero" x="47.5"/><use href="#ds-cents" x="58"/>
        </g>
        <g transform="translate(32 95)">
        <use href="#ds-avatar" color="var(--ill-deep)"/>
        <path fill="var(--ill-deeper)" d="M-5 4C-7-3-4-8 0-8S6-4 5 4L3 1C4-1 1-2 1-4Q0-2-3-2L-4 2Z"/>
        <path transform="translate(19 3.6)" d="M0-7.2 2.9-3l2.9-4.2M2.9-3V0M8.8 0a2.5 2.65 0 1 1 0-5.3 2.5 2.65 0 1 1 0 5.3M13-5.2V-2c0 3.1 4.3 2.5 4.3-.5m0-2.7V0" stroke="var(--ill-ink)" fill="none" strokeWidth="1.22"/>
        <use href="#ds-share" x="88" y="3.6"/><use href="#ds-tick" x="150"/>
        </g>
        <g transform="translate(32 123)">
        <use href="#ds-avatar" color="var(--ill-tint-3)"/>
        <path fill="var(--ill-deep)" d="M-4 0Q-6-7-1-7 6-8 5 1L2-4Q-1-2-3-3Z"/>
        <path transform="translate(19 3.6)" d="M.5 0v-7.2h.4L4-1l3.1-6.2h.4V0M10.1 0v-5.2m0-2v-.15M16.9-4c-2.1-2.8-5.3-.6-4.6 2.1.6 2.4 3.4 2.4 4.6.7m0-4V0" stroke="var(--ill-ink)" fill="none" strokeWidth="1.22"/>
        <use href="#ds-share" x="88" y="3.6"/><use href="#ds-tick" x="150"/>
        </g>
        <g transform="translate(32 151)">
        <use href="#ds-avatar" color="var(--ill-deeper)"/>
        <path fill="var(--ill-deeper)" d="M-4.5 0Q-7-5-3-6L-4-7Q3-9 4-5 6-4 4 0L2-4Q1-3-2-4Z"/>
        <path transform="translate(19 3.6)" d="M.5 0v-7.2m5.1 0L.5-2.1m2.1-2.1L5.7 0M11.6-.9C10 .9 7 .1 7-2.7c0-3.4 4.8-3.6 4.8.2H7.2M17.9-4c-2.1-2.8-5.3-.6-4.6 2.1.6 2.4 3.4 2.4 4.6.7m0-4V0M20 0v-5.2m0 2.5c0-3.4 4.3-3.6 4.3-.6V0" stroke="var(--ill-ink)" fill="none" strokeWidth="1.22"/>
        <use href="#ds-share" x="88" y="3.6"/><use href="#ds-tick" x="150"/>
        </g>
        </g>
        </g>
        </g>
        </g>
        {/* Clipped to above the table's lower edge, so a friend rising from behind it never shows below it. */}
        <g clipPath="url(#ds-seated)">
        <g className="ds-enter ds-enter-cap">
        {/* His seat: it arrives with him, but stays put when he leans. */}
        <path fill="url(#ds-seat)" d="M23 425C21 398 26 392 48 395L54 425Z"/>
        <g className="ds-move ds-body-cap">
        <path fill="url(#ds-hood)" d="M36 426Q45 375 69 328C59 313 81 276 112 290L135 298 170 310Q179 317 177 325C202 337 214 380 225 420Z"/>
        <path fill="var(--ill-shade)" opacity=".5" d="M74 422Q70 410 67 370L81 422ZM154 333Q162 331 173 318L163 333 155 337ZM190 373Q198 408 165 420L153 420Z"/>
        <path fill="url(#ds-sleeve)" d="M69 329C72 315 87 305 103 309Q124 313 144 331L137 396 79 419Z"/>
        <path fill="none" stroke="var(--ill-shade)" strokeWidth="1.35" d="M69 329Q74 313 94 309C116 306 128 324 147 333M81 322Q90 317 100 322M106 328C121 338 119 377 127 389M146 332l-1 42M163 334l-.5 28M157 338Q171 334 176 324M67 375Q74 402 75 421M190 413Q200 405 208 404M112 291l8 3M98 294q17 1 29 10"/>
        <path fill="var(--ill-shade)" d="M101 400Q107 389 124 389L149 372 183 358Q176 382 139 388L110 407Q112 399 121 392Q111 392 101 400"/>
        <g className="ds-move ds-head-cap">
        <path fill="url(#ds-hand)" d="M122 298C131 295 138 278 142 260L175 300Q161 316 157 326H152Q139 308 122 298Z"/>
        <path fill="url(#ds-neck)" d="M156 292L174 306 164 314Q158 306 156 292"/>
        <path fill="url(#ds-bill)" d="M146 241Q185 217 224 222C245 224 232 246 203 245Z"/>
        <path fill="url(#ds-skin)" d="M148 228C167 217 198 220 207 243Q213 255 207 269L210 282Q210 286 205 287C201 297 196 311 188 312 173 313 153 294 145 277L136 256Z"/>
        <path fill="url(#ds-warm)" d="M173 232Q203 230 206 249L201 245Q187 244 169 254L166 265 157 262Z" opacity=".72"/>
        <path fill="url(#ds-dark)" d="M125 257Q114 263 113 270Q115 273 125 271Q122 278 128 279L129 275Q130 283 136 286L137 282Q141 288 148 273L158 259Q161 264 166 260L169 252Q177 250 180 238L206 237 210 251 215 249 218 251Q219 241 212 236L215 236Q191 218 166 225Z"/>
        <path fill="url(#ds-fringe)" d="M137 248Q123 261 138 277L140 267 156 254 170 254Q163 248 167 241Z"/>
        <path fill="url(#ds-skin)" d="M160 264C158 250 145 247 142 258 140 268 148 278 155 275Z"/>
        <path fill="none" stroke="#ef885d" strokeWidth="1.5" d="M147 256q6-2 7 8M147 272q1 3 6 3"/>
        <ellipse cx="190" cy="278" rx="15" ry="10" fill="url(#ds-cheek)" opacity=".64"/>
        <path fill="#2f3440" d="M186 253Q187 247 198 251Q203 254 200 256Q193 253 186 253M205 261Q209 254 210 259L209 262Z"/>
        <path fill="#2f3440" d="M186 264Q190 265 193 268Q194 261 196 264Q196 272 191 268Z"/>
        <path fill="#f69867" d="M205 266Q206 277 209 281Q205 279 203 276Z"/>
        <path fill="none" stroke="#e88055" strokeWidth="1.6" d="M198 284q6 5 10 1"/>
        <path fill="#a34e43" d="M183 283Q189 292 198 294Q195 300 188 295Q184 291 183 283"/>
        <path fill="#fff" d="M185 285Q192 291 198 293L196 295Q189 294 185 285"/>
        <path fill="var(--ill-deeper)" d="M147 214C147 209 154 207 155 212Z"/>
        <path fill="url(#ds-cap)" d="M125 257C117 211 179 194 199 221L201 224Q174 234 158 245Q139 249 125 257"/>
        <path fill="var(--ill-deep)" d="M125 257Q169 234 201 224L182 234Q174 240 157 245Z" opacity=".52"/>
        <path fill="url(#ds-bill)" d="M156 245Q196 218 226 222Q234 223 234 229Q223 232 210 235L178 238Z"/>
        <path fill="none" stroke="var(--ill-tint-3)" opacity=".44" d="M138 250Q133 224 150 213M168 235Q170 216 186 212M187 230Q213 221 229 225"/>
        </g>
        <g className="ds-move ds-hand-cap">
        <path fill="#ecac85" d="M185 352C191 338 198 335 205 332S212 324 216 328L213 340Z"/>
        <path fill="url(#ds-phone)" d="M204 345 226 308Q228 304 232 305L251 309Q257 310 254 316L237 351Z"/>
        <path fill="#5a6070" opacity=".34" d="M211 337 229 308Q230 307 233 307L252 311Q255 312 253 316L243 336Z"/>
        <ellipse cx="235" cy="312" rx="3.5" ry="2.5" fill="#23262f" transform="rotate(-25 235 312)"/>
        <path fill="url(#ds-hand)" d="M170 367Q181 362 186 348Q193 337 208 335L217 334 215 339C223 335 230 333 237 334 243 334 245 341 239 342L218 347Q232 344 239 343C246 343 246 350 238 352Q241 357 233 361C234 365 229 369 222 372L205 378 195 380 183 390Z"/>
        <path fill="none" stroke="#ef9268" strokeWidth="1.45" d="M218 347Q227 345 237 342M220 356 237 352M219 366Q228 364 233 361"/>
        </g>
        <path fill="url(#ds-sleeve)" d="M99 421C104 401 121 389 142 377L173 364Q180 380 193 389L158 419Z"/>
        <path fill="none" stroke="var(--ill-shade)" strokeWidth="1.35" d="M108 406Q116 393 145 376L171 365M155 374Q159 391 174 402M172 364Q177 379 191 389L174 403Q172 412 162 419M191 390Q194 395 191 401"/>
        </g>
        </g>
        <g className="ds-enter ds-enter-bun">
        {/* Her seat: its backrest shows either side of her. */}
        <rect x="248" y="348" width="168" height="80" rx="14" fill="url(#ds-seat)"/>
        <g className="ds-move ds-body-bun">
        <path fill="url(#ds-hand)" d="M390 373 415 379Q420 393 419 413L384 405Z"/>
        <path fill="#ea9670" d="M393 374 415 379 404 384 419 410Z"/>
        <path fill="url(#ds-shirt)" d="M263 377C270 364 275 336 293 327Q302 322 317 324L338 316 378 328Q396 332 401 343L417 379 398 382 390 417 282 422 285 384Z"/>
        <path fill="url(#ds-fold)" d="M299 337Q313 347 300 388L309 366 301 417 286 418 298 385Q311 349 299 337Z"/>
        <path fill="url(#ds-fold)" d="M263 378Q282 373 303 390L302 393Z"/>
        <path fill="#ba6749" opacity=".58" d="M263 377Q269 377 276 380L264 382Z"/>
        <path fill="url(#ds-hand)" d="M269 379Q287 380 301 390L290 418 250 421Z"/>
        <path fill="none" stroke="#dbab98" opacity=".5" d="M263 377Q286 378 302 391L310 365M306 371Q313 352 300 338M324 346C331 361 354 365 365 352M386 340Q389 353 394 357"/>
        <g className="ds-move ds-head-bun">
        <path fill="url(#ds-hand)" d="M318 317Q326 351 348 354Q365 354 374 320L335 293Z"/>
        <path fill="url(#ds-neck)" d="M340 315Q354 346 365 335L371 323Z"/>
        <path fill="url(#ds-dark)" d="M317 293C308 286 286 289 288 276 275 273 281 253 292 252 288 240 306 230 316 238 321 234 326 239 327 247L336 269Z"/>
        <path fill="#5b6273" opacity=".44" d="M286 256Q281 272 300 273L291 277Q279 270 286 256M305 243Q325 234 322 253L315 252Z"/>
        <path fill="#262b36" d="M317 258C304 266 298 249 311 250Q313 245 316 248L320 255Z"/>
        <path fill="url(#ds-dark)" d="M299 314Q289 304 302 279Q308 245 344 243C363 240 376 252 383 266Q401 276 392 295C390 282 387 309 374 316L339 323Q332 333 311 322 306 322 301 313Z"/>
        <path fill="url(#ds-fringe)" d="M300 285Q305 259 321 250Q345 237 361 248Q334 253 327 278L317 296Q309 308 319 323Q291 311 300 285"/>
        <path fill="none" stroke="#262b36" strokeWidth="1.2" opacity=".65" d="M302 280C299 265 324 239 347 244M280 265q-1 8 5 9M296 296q-4 11 2 16M346 246q9 1 13 9M377 264q15 7 17 17"/>
        <path fill="url(#ds-skin)" d="M328 295Q338 288 341 271C343 257 355 250 366 255Q377 258 382 276C391 292 393 302 382 316Q373 331 357 328 338 325 328 313C315 315 309 299 317 293Q322 289 328 295Z"/>
        <path fill="#e88761" d="M332 292Q340 281 341 272 343 280 332 292M363 255Q375 257 381 275L376 269Q373 259 363 255" opacity=".64"/>
        <ellipse fill="url(#ds-cheek)" cx="348" cy="300" rx="14" ry="10"/>
        <ellipse fill="url(#ds-cheek)" cx="382" cy="289" rx="8" ry="7"/>
        <path fill="#2f3440" d="M341 280C340 274 348 269 353 271Q355 272 352 274Q346 274 341 280M367 269C368 265 376 265 378 270Q374 269 369 270Q367 271 367 269"/>
        <path fill="none" stroke="#2f3440" strokeWidth="2" d="M347 288q5-6 10-1M372 282q3.4-5.5 8-2"/>
        <path fill="none" stroke="#e37c51" strokeWidth="1.5" d="M367 283Q369 288 373 291 376 295 369 296M318 299Q323 296 325 303"/>
        <path fill="#7c3f42" d="M355 303Q365 303 377 299C380 317 356 319 355 303"/>
        <path fill="#fff" d="M357 303Q369 303 376 299L375 303Q370 306 358 306Z"/>
        <path fill="#ed8266" d="M359 312Q365 307 374 311Q368 317 359 312"/>
        <ellipse cx="329" cy="315.7" rx="5.1" ry="5.5" fill="none" stroke="#fff" strokeWidth="1.15"/>
        <g>
        <path fill="url(#ds-hand)" d="M383 413Q375 381 367 347L365 335Q364 329 371 325L382 314Q388 305 388 298Q390 295 393 299Q396 298 398 302L402 316Q402 320 398 325L384 338Q388 356 405 382 418 397 419 413L399 415Z"/>
        <path fill="url(#ds-warm)" d="M364 329Q382 318 388 301L386 316 382 322 371 329Q368 335 372 350L366 345Z"/>
        <path fill="none" stroke="#ed8c5b" strokeWidth="1.3" d="M366 345Q361 331 372 325L382 315Q388 307 388 299M371 334Q369 328 374 325L387 315 388 307Q389 301 391 304L396 317M392 298Q395 300 398 314M385 337Q391 330 396 327M404 381Q414 396 417 406"/>
        <path fill="#e7855b" d="M384 337Q385 346 390 354L385 342Z"/>
        </g>
        </g>
        </g>
        </g>
        <g className="ds-enter ds-enter-glasses">
        {/* His seat, mirroring the cap friend's: it peeks out past his back. */}
        <path fill="url(#ds-seat)" d="M628 427C630 398 625 392 603 395L597 427Z"/>
        <g className="ds-move ds-body-glasses">
        <path fill="url(#ds-hand)" d="M448 390Q444 401 440 421L476 421 467 390Z"/>
        <path fill="#de815d" d="M442 399Q457 400 470 407L467 395Z"/>
        <path fill="url(#ds-tee)" d="M490 297 539 282 572 425 489 422Z"/>
        <path fill="#dde3ee" d="M492 305Q510 341 530 312L539 420 527 421 518 323Q507 330 499 317L506 402Z"/>
        <path fill="url(#ds-lavender)" d="M467 404Q450 398 438 399Q448 364 455 339 461 317 474 314L495 301Q501 308 502 355L505 424 472 422Z"/>
        <path fill="url(#ds-lavender)" d="M523 325Q523 301 537 282C566 278 599 285 611 312Q626 342 615 395L581 385 602 426 529 425Q524 377 523 325Z"/>
        <path fill="var(--ill-shade)" opacity=".5" d="M564 335Q569 350 561 387L569 379ZM439 398Q445 396 459 398L443 402ZM574 381Q600 374 615 395L608 406ZM484 330Q488 335 500 348L499 322Z"/>
        <path fill="none" stroke="var(--ill-shade)" strokeWidth="1.25" d="M472 417Q469 369 467 361M563 336Q568 354 563 380M569 333Q572 316 581 307M568 365Q581 361 591 364M440 398Q455 397 469 404" opacity=".55"/>
        <path fill="var(--ill-deeper)" d="M518 298 536 273Q544 273 551 280L553 320 537 313 524 330Z"/>
        <path fill="url(#ds-cuff)" d="M514 300 536 273Q547 273 551 281L553 319 536 311 524 326Z"/>
        <path fill="url(#ds-cuff)" d="M484 330Q490 300 501 293L505 339 494 322Z"/>
        <path fill="none" stroke="var(--ill-shade)" strokeWidth="1.65" d="M497 299Q489 308 485 329L494 322 501 331M551 281Q554 301 553 319L536 312Q528 317 524 326"/>
        <g className="ds-move ds-head-glasses">
        <path fill="url(#ds-warm)" d="M488 281 501 298Q505 317 514 316 528 314 530 305L540 279 523 241Z"/>
        <path fill="url(#ds-neck)" d="M488 282 501 299 507 310 507 302Q517 297 521 273Z"/>
        <path fill="url(#ds-dark)" d="M463 260Q454 257 453 248 444 253 441 244 438 238 444 230 437 212 457 205 461 189 485 194 505 182 518 199 538 195 539 216 552 221 546 236L544 234Q547 246 539 251 541 263 533 267L523 248 487 248Z"/>
        <path fill="url(#ds-fringe)" d="M445 240Q455 241 456 224Q476 229 487 214Q491 207 480 203 464 203 462 214 446 214 445 240"/>
        <path fill="url(#ds-skin)" d="M457 241Q457 220 468 220 475 211 483 221 493 231 502 225 507 238 517 241Q518 230 526 230C538 229 538 250 527 257Q524 269 514 282C508 290 498 300 486 295Q470 288 463 271L458 254Z"/>
        <path fill="#e88258" opacity=".55" d="M457 242Q460 224 470 224L478 219 486 224 501 225Q484 227 481 218L473 216 467 220Q455 220 457 242M503 226Q509 245 517 242L517 240Z"/>
        <path fill="url(#ds-fringe)" d="M464 207C469 206 480 209 484 214Q497 216 513 209L516 219Q500 231 487 224 478 216 476 216 469 221 463 216Z"/>
        <path fill="none" stroke="#262b36" opacity=".64" d="M443 247Q436 239 445 230M451 219Q459 212 470 218M458 204Q463 190 481 194M487 214Q496 226 511 217M518 200Q529 195 537 206M537 241Q536 254 528 257"/>
        <ellipse cx="497" cy="260" rx="14" ry="9" fill="url(#ds-cheek)"/>
        <path fill="#2f3440" d="M459 245C459 240 464 236 469 239Q471 241 468 242Q462 241 459 245M478 234C478 230 489 226 494 232Q495 234 492 233Q486 231 480 235Q478 236 478 234"/>
        <path fill="none" stroke="#e88054" strokeWidth="1.55" d="M522 242Q525 233 530 237M474 253Q475 257 472 263C470 267 475 269 479 266"/>
        <g transform="rotate(-17 478 250)">
        <g fill="#fff" fillOpacity=".065" stroke="#262b36" strokeWidth="1.55">
        <rect x="452" y="239" width="17" height="21" rx="7.5"/>
        <rect x="480" y="239" width="18" height="22" rx="8"/>
        <path fill="none" d="M469 247Q474 243 480 247M498 245l13 .8M450 244h2"/>
        </g>
        <g fill="#262b36"><ellipse cx="463" cy="250" rx="1.82" ry="3.52"/><ellipse cx="489" cy="249" rx="1.82" ry="3.72"/></g>
        </g>
        <path fill="#873f3e" d="M476 274Q487 273 497 264C498 276 485 287 476 274"/>
        <path fill="#fff" d="M478 274Q489 271 495 265L494 269Q489 274 481 276Z"/>
        <path fill="#f78766" d="M483 280Q485 275 493 275Q488 282 483 280Z"/>
        </g>
        <g className="ds-move ds-hand-glasses">
        <path fill="url(#ds-phone)" d="M455 361 439 329Q437 325 442 324L462 321Q468 320 470 325L489 361Z"/>
        <path fill="#5a6070" d="M445 326 463 323Q467 323 469 327L482 353 455 351 441 329Q440 327 445 326" opacity=".36"/>
        <ellipse cx="447" cy="330" rx="3.5" ry="2.45" fill="#23262f" transform="rotate(31 447 330)"/>
        <path fill="url(#ds-hand)" d="M568 391Q569 379 575 377C591 376 609 385 613 394L607 420Q606 427 597 426L543 422Q521 415 501 396L481 389Q471 390 457 382 449 379 451 373 447 370 449 364 443 356 450 354 447 347 454 347Q461 346 475 351L484 352Q480 346 484 346 494 347 499 354L508 370Q534 383 568 391Z"/>
        <path fill="none" stroke="#e78b61" strokeWidth="1.5" d="M568 391Q579 394 584 399M451 354Q463 359 473 361M449 364Q455 369 469 371M451 373Q454 378 465 381M482 352Q476 351 472 350"/>
        <path fill="#ffdbaf" opacity=".5" d="M450 350Q452 345 465 349L462 352Z"/>
        </g>
        </g>
        </g>
        </g>
        <g>
        <g className="ds-enter ds-enter-table">
        <path fill="url(#ds-table)" d="M23 425Q105 420 278 416C351 414 364 404 419 413L606 427Q578 431 464 432C358 434 296 447 180 446Q63 445 29 434Q22 432 23 425"/>
        <path fill="var(--ill-deep)" opacity=".12" d="M305 415Q354 412 379 410L359 427Q330 433 305 415"/>
        </g>
        <g className="ds-enter ds-enter-props">
        <g id="ds-coffee-to-go">
        <path fill="url(#ds-cup)" d="M230 392H266L261 430Q247 433 234 430Z"/>
        <path fill="var(--ill-deeper)" d="M231 393Q248 395 265 393L265 397Q244 399 231 395Z" opacity=".48"/>
        <path fill="var(--ill-tint-1)" d="M228 389Q228 388 232 388L233 383Q247 381 263 383L265 388Q268 388 268 390V394Q248 395 228 394Z"/>
        <path fill="var(--ill-tint-2)" d="M232 388Q247 386 265 388Z"/>
        </g>
        <use href="#ds-coffee-to-go" transform="translate(267 1)"/>
        <g>
        <path d="M359 396Q369 393 367 402Q366 409 357 409" stroke="var(--ill-deep)" strokeWidth="4" fill="none"/>
        <path fill="url(#ds-cup)" d="M327 389Q344 386 363 389L360 413Q345 417 331 416Z"/>
        <ellipse fill="var(--ill-tint-1)" cx="345" cy="388" rx="18.4" ry="2"/>
        <ellipse fill="var(--ill-deeper)" cx="345" cy="389" rx="16.8" ry=".95"/>
        </g>
        <g>
        <path fill="var(--ill-paper)" d="M319 426Q312 439 339 443L433 438Q453 437 452 427Z"/>
        <ellipse cx="385" cy="427" rx="67" ry="14" fill="var(--ill-tint-1)"/>
        <ellipse cx="385" cy="428" rx="58" ry="10" fill="url(#ds-table)"/>
        <ellipse cx="383" cy="431" rx="51" ry="6" fill="var(--ill-paper)" opacity=".46"/>
        <path fill="#f5ab6f" d="M376 421Q378 416 386 415C404 415 435 425 430 433L416 434Z"/>
        <path fill="#ffca89" d="M379 420Q378 414 392 416Q425 423 427 433L420 434Z"/>
        <path fill="#ffb371" d="M351 435 379 420Q412 422 422 434L361 437Z"/>
        <path fill="#ffce85" d="M351 435 377 421Q402 419 419 434Q372 438 351 435"/>
        <path fill="#ed8552" d="M379 427Q372 425 380 423Q392 421 394 425Q392 428 379 427M369 429Q375 429 379 432Q373 434 365 431ZM396 430Q409 426 411 430Q413 433 396 433Q389 433 396 430"/>
        <path fill="#f5a568" d="m380 432 8-3 4 2-9 2ZM385 418q14 0 29 7L394 420Z"/>
        </g>
        </g>
        </g>
    </svg>
  );
}
