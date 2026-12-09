"use client";

import { useEffect, useRef } from "react";

/**
 * Runs `effect` once per successful submit. Server actions return a new
 * `done` value (a timestamp) on each success, so a repeated success with the
 * same form still counts.
 */
export function useOnDone(done: number | undefined, effect: () => void) {
  const last = useRef(done);
  const latest = useRef(effect);
  useEffect(() => {
    latest.current = effect;
  });
  useEffect(() => {
    if (done === undefined || done === last.current) return;
    last.current = done;
    latest.current();
  }, [done]);
}
