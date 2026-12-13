import { cn } from "@/lib/cn";

/*
  The landing page's small illustrations: the three "How it works" steps, the
  arrow between them, and the two drawings in the closing call to action.
  Colors come from the --ill-* palette in app/globals.css, so they follow light
  and dark. All are decorative: the text beside each one says what it shows.
*/

type ArtProps = { className?: string };

function Art({ viewBox, className, children }: { viewBox: string; className?: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="var(--ill-line)"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("illustration spot-art", className)}
    >
      {children}
    </svg>
  );
}

/** The fill of the drawings' larger shapes: lit from the top-left in both themes. */
function Wash({ id }: { id: string }) {
  return (
    <linearGradient id={id} x1="0" y1="0" x2="0.8" y2="1">
      <stop stopColor="var(--ill-wash-from)" />
      <stop offset="1" stopColor="var(--ill-wash-to)" />
    </linearGradient>
  );
}

/**
 * A tick or plus on a success-tinted disc. `draw` lets the scroll reveal draw
 * the mark in (`reveal-draw` in app/globals.css).
 */
function Badge({ x, y, kind, draw }: { x: number; y: number; kind: "check" | "plus"; draw?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="19" fill="var(--ill-success-bg)" stroke="var(--ill-line)" />
      <path
        d={kind === "check" ? "M-8 0l5.5 5.5L8-6" : "M-8 0H8M0-8V8"}
        stroke="var(--ill-success)"
        strokeWidth="4.2"
        pathLength={draw ? 1 : undefined}
        className={draw ? "reveal-draw art-tick" : undefined}
      />
    </g>
  );
}

/** The peso sign, centered on the origin. */
const PESO = "M-5 12V-11H2a7.5 7.5 0 0 1 0 15H-5M-10-6h23M-10-1h23";

const HAIR = [
  "M-15-2Q-17-20 0-20Q16-20 15-2Q5-2 2-10Q-2-1-15-2Z",
  "M-15-3Q-15-20 0-20Q15-20 15-2Q8-2 5-9Q1-2-15-3Z",
  "M-15-1Q-16-20 0-20Q16-20 15-2Q6-2 1-11Q-4-1-15-1Z",
];

function Person({ transform, hair }: { transform: string; hair: string }) {
  return (
    <g transform={transform}>
      <path fill="url(#art-group)" d="M-30 51v-7a30 28 0 0 1 60 0v7q0 5-30 5t-30-5Z" />
      <rect x="-16" y="-21" width="32" height="38" rx="16" fill="var(--ill-paper)" />
      <path fill="var(--ill-deep)" stroke="none" d={hair} />
      <rect x="-16" y="-21" width="32" height="38" rx="16" />
    </g>
  );
}

export function CreateGroupArt({ className }: ArtProps) {
  return (
    <Art viewBox="0 0 128 104" className={className}>
      <defs>
        <Wash id="art-group" />
      </defs>
      <Person transform="translate(30 42) scale(0.8)" hair={HAIR[0]} />
      <Person transform="translate(98 42) scale(0.8)" hair={HAIR[1]} />
      <Person transform="translate(64 31)" hair={HAIR[2]} />
      <Badge x={103} y={79} kind="plus" />
    </Art>
  );
}

export function AddExpensesArt({ className }: ArtProps) {
  return (
    <Art viewBox="0 0 128 104" className={className}>
      <path
        fill="var(--ill-paper)"
        d="M26 94V17a8 8 0 0 1 8-8h60a8 8 0 0 1 8 8v77l-9.5-9-9.5 9-9.5-9-9.5 9-9.5-9-9.5 9-9.5-9Z"
      />
      <g strokeWidth="4">
        <path d="M45 27h38M45 42h38" />
        <path transform="translate(63 65) scale(0.98)" strokeWidth="3.3" d={PESO} />
      </g>
    </Art>
  );
}

export function SettleUpArt({ className }: ArtProps) {
  return (
    <Art viewBox="0 0 128 104" className={className}>
      <defs>
        <Wash id="art-wallet" />
      </defs>
      <path d="M10 35Q10 23 22 20L78 7Q88 5 91 15L96 34Z" fill="url(#art-wallet)" />
      <path d="M25 27 79 14" stroke="var(--ill-tint-3)" strokeWidth="4.5" />
      <rect x="10" y="27" width="95" height="57" rx="12" fill="url(#art-wallet)" />
      <path fill="var(--ill-paper)" d="M110 51v12a5 5 0 0 1-5 5H84a11 11 0 0 1 0-22h21a5 5 0 0 1 5 5Z" />
      <circle cx="85" cy="57" r="4" stroke="none" fill="var(--ill-deep)" />
      <Badge x={101} y={78} kind="check" draw />
    </Art>
  );
}

const ARROW_PATH = "M4 27C40 6 84 6 122 26";

/**
 * The dashed arrow between two steps. A dashed stroke can't be drawn in with a
 * dash offset (it would shift its own dashes), so the dashes sit under a mask:
 * a solid copy of the path that the scroll reveal draws in, laying them down
 * one by one like a trail. Then the arrowhead pops in. `id` names the mask and
 * must be unique on the page.
 */
export function StepArrow({ id, className }: ArtProps & { id: string }) {
  return (
    <Art viewBox="0 0 128 40" className={className}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="128" height="40">
          <path d={ARROW_PATH} stroke="#fff" strokeWidth="8" pathLength={1} className="reveal-draw art-trail" />
        </mask>
      </defs>
      <g stroke="var(--ill-tint-3)" strokeWidth="2.5">
        <path strokeDasharray="6 6" d={ARROW_PATH} mask={`url(#${id})`} />
        <path d="m115 14 9 13-15 3" className="reveal-pop art-arrowhead" />
      </g>
    </Art>
  );
}

/** A receipt with a tick: the closing call to action's left drawing. */
export function ReceiptArt({ className }: ArtProps) {
  return (
    <Art viewBox="0 0 136 128" className={className}>
      <g transform="rotate(-15 59 64)" strokeWidth="3.5">
        <path fill="var(--ill-paper)" d="M20 112V24a8 8 0 0 1 8-8h62a8 8 0 0 1 8 8v88l-13-11-13 11-13-11-13 11-13-11Z" />
        <path d="M40 36h38M40 54h38M40 72h26" stroke="var(--ill-tint-3)" strokeWidth="4.5" />
      </g>
      <Badge x={101} y={91} kind="check" />
      <path d="M101 20l4-12M111 27l11-10M116 37l12-2" strokeWidth="5.5" />
    </Art>
  );
}

/** A wallet with a note and a peso coin: the closing call to action's right drawing. */
export function WalletArt({ className }: ArtProps) {
  return (
    <Art viewBox="0 0 152 128" className={className}>
      <defs>
        <Wash id="art-cta-wallet" />
      </defs>
      <g strokeWidth="3.5">
        <path d="M14 58V49q0-9 10-11l74-13q9-2 9 9v19Z" fill="var(--ill-paper)" />
        <path d="M29 49 88 16q5-3 8 3l16 30Z" fill="var(--ill-success-bg)" />
        <path d="m54 44 31-17q2 4 7 3l8 14" stroke="var(--ill-success)" strokeWidth="4" />
        <rect x="13" y="45" width="108" height="66" rx="13" fill="url(#art-cta-wallet)" />
        <path d="M126 74v13a6 6 0 0 1-6 6H97a13 13 0 0 1 0-26h23q6 0 6 7Z" fill="var(--ill-paper)" />
        <circle cx="97" cy="80" r="4.5" fill="var(--ill-deep)" stroke="none" />
        <circle cx="122" cy="101" r="22" fill="var(--ill-coin)" />
        <path transform="translate(121 101) scale(0.9)" strokeWidth="3.3" d={PESO} />
      </g>
      <path d="m8 24 9 10M25 12l4 12M40 8l-1 11" strokeWidth="5.5" />
    </Art>
  );
}
