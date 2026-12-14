import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ApartmentScene } from "@/components/landing/demo-art/apartment-scene";
import { JapanScene } from "@/components/landing/demo-art/japan-scene";
import { LunchScene } from "@/components/landing/demo-art/lunch-scene";
import { HoverMotion } from "@/components/landing/hover-motion";
import { Reveal } from "@/components/landing/reveal";
import { DEMO_GROUPS, demoGroupHref, type DemoGroupKey } from "@/lib/domain/demo-groups";

interface DemoPick {
  key: DemoGroupKey;
  blurb: string;
  cta: string;
  /** Inline SVG, so its people and props can move while the card is hovered. */
  Scene: (props: { className?: string }) => React.ReactNode;
}

const PICKS: DemoPick[] = [
  { key: "japan", blurb: "Split trains, stays, and meals in yen.", cta: "Explore trip", Scene: JapanScene },
  {
    key: "apartment",
    blurb: "Share rent, utilities, and groceries.",
    cta: "Explore apartment",
    Scene: ApartmentScene,
  },
  { key: "lunch", blurb: "Keep track of who paid for lunch.", cta: "Explore lunches", Scene: LunchScene },
];

/** A row fills in left to right (one column, then two from sm, three from lg). */
const CARD_DELAY = [
  "[--reveal-delay:100ms]",
  "[--reveal-delay:100ms] sm:[--reveal-delay:200ms]",
  "[--reveal-delay:100ms] lg:[--reveal-delay:300ms]",
];

/**
 * Three sample groups, each opening the guest demo straight in that group. The
 * cards are links to /guest, which is static and starts the demo only once it's
 * open in a browser, so prefetching or a link preview never creates a guest.
 */
export function DemoGroups() {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {PICKS.map((pick, index) => (
        <DemoCard key={pick.key} pick={pick} index={index} />
      ))}
    </ul>
  );
}

function DemoCard({ pick, index }: { pick: DemoPick; index: number }) {
  const name = DEMO_GROUPS[pick.key];
  return (
    <Reveal
      as="li"
      className={`demo-card reveal-rise group relative flex flex-col overflow-hidden rounded-xl border border-border transition-colors duration-300 ease-out hover:border-accent/60 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus ${CARD_DELAY[index]}`}
    >
      {/* Hovering the card, or focusing its link, sets the scene moving (see
          "Demo group scenes" in globals.css); on leave each part finishes its swing. */}
      <HoverMotion className="flex flex-1 flex-col">
      {/* Full bleed: the card's rounded corners and overflow clip the scene. Positioned,
          so a drawing of another shape can't stretch the 3:2 frame (it's cropped instead). */}
      <div className="reveal-rise relative aspect-[3/2] [--reveal-after:100ms]">
        <pick.Scene className="demo-scene absolute inset-0 size-full" />
      </div>
      <div className="flex flex-1 flex-col px-6 pt-5 pb-6">
        <h3 className="reveal-rise text-2xl font-bold tracking-tight [--reveal-after:160ms]">{name}</h3>
        <p className="reveal-rise mt-1.5 flex-1 text-text-secondary [--reveal-after:220ms]">{pick.blurb}</p>
        <Link
          href={demoGroupHref(pick.key)}
          prefetch={false}
          rel="nofollow"
          className="mt-4 self-start font-semibold text-accent after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none"
        >
          {/* The rise is on the text, not the link: a transformed link would hold
              its ::after, which stretches the click area over the whole card. */}
          <span className="reveal-rise inline-flex items-center gap-1.5 [--reveal-after:280ms]">
            {pick.cta}
            <span className="sr-only"> in the {name} demo</span>
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform motion-safe:group-hover:translate-x-0.5"
            />
          </span>
        </Link>
      </div>
      </HoverMotion>
    </Reveal>
  );
}
