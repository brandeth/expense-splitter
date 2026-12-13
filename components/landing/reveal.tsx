"use client";

import { useEffect, useRef } from "react";

/** Keep in step with the `reveal-backstop` delay in app/globals.css. */
const BACKSTOP_MS = 2500;

/**
 * Plays a section's entrance once, the first time it scrolls into view. CSS
 * does the animating (see "Scroll reveal" in app/globals.css); this only moves
 * `data-reveal` along:
 *
 * - `pending`, as rendered on the server: hidden, with a CSS backstop that
 *   shows the content after 2.5s in case this script never runs.
 * - `armed`, once hydrated: hidden, waiting to scroll into view (the backstop
 *   no longer applies).
 * - `shown`: plays the entrance.
 *
 * The hidden states only apply when motion is allowed and scripting is on, so
 * with reduced motion or no JavaScript the content is simply there.
 */
export function Reveal({
  as: Tag = "div",
  children,
  className,
}: {
  /** `li` for an item that reveals on its own inside a list. */
  as?: "div" | "li";
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement & HTMLLIElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Hydrated after the backstop may have shown it: stay shown rather than hide it again.
    if (performance.now() > BACKSTOP_MS) {
      element.dataset.reveal = "shown";
      return;
    }
    element.dataset.reveal = "armed";
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        element.dataset.reveal = "shown";
        observer.disconnect();
      },
      // Once a quarter of it is on screen, wherever that is: a section already in
      // view at load (the bottom of a tall screen) plays straight away instead of
      // sitting there empty until a scroll.
      { threshold: 0.25 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} data-reveal="pending" className={className}>
      {children}
    </Tag>
  );
}
