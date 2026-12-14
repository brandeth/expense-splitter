"use client";

import { useRef } from "react";

/**
 * Hover control for an illustration's CSS animations (see "Landing
 * illustration motion" in app/globals.css). CSS alone plays the short idle
 * motion on load; this only adds hover:
 *
 * - Looping parts (`.ds-move`) keep cycling while the pointer is over the
 *   drawing, and on leave they finish the cycle they're in, so they come back
 *   to rest instead of snapping. A CSS `:hover` rule can't do that.
 * - Burst parts (`.ds-spark`) play once from the start on every enter.
 * - Entrance groups (`.ds-enter-*`) are left alone: they wrap the moving parts
 *   rather than carry those classes, so they play once on load and never loop.
 *
 * Parts that shouldn't move until hovered (the demo group scenes) declare their
 * animation `paused` in CSS: they rest on their first keyframe until `start`.
 * Keyboard focus inside the wrapper (a card's link) starts and settles them too.
 *
 * With reduced motion the CSS defines no animations, so there's nothing to drive.
 */
export function HoverMotion({ children, className }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const animations = () =>
    (ref.current?.getAnimations({ subtree: true }) ?? []).filter(
      (animation): animation is CSSAnimation => animation instanceof CSSAnimation,
    );
  const targetOf = (animation: CSSAnimation) => (animation.effect as KeyframeEffect | null)?.target;

  const start = () => {
    for (const animation of animations()) {
      const target = targetOf(animation);
      if (!animation.effect || !target) continue;
      if (target.classList.contains("ds-spark")) {
        // Drop the load delay and keep only the stagger between the strokes.
        animation.effect.updateTiming({ delay: Number(target.getAttribute("data-stagger") ?? 0) });
        animation.currentTime = 0;
        animation.play();
      } else if (target.classList.contains("ds-move")) {
        const finished = animation.playState === "finished";
        animation.effect.updateTiming({ iterations: Infinity });
        // A finished part is at rest; start its cycle from there rather than mid-swing.
        if (finished) animation.currentTime = 0;
        animation.play();
      }
    }
  };

  const settle = () => {
    for (const animation of animations()) {
      const target = targetOf(animation);
      if (!animation.effect || !target?.classList.contains("ds-move")) continue;
      const { currentIteration } = animation.effect.getComputedTiming();
      animation.effect.updateTiming({ iterations: (currentIteration ?? 0) + 1 });
    }
  };

  return (
    <div
      ref={ref}
      onPointerEnter={start}
      onPointerLeave={settle}
      onFocus={start}
      onBlur={settle}
      className={className}
    >
      {children}
    </div>
  );
}
