import { landing } from "./landing.ts";
import type { Scene } from "./types.ts";

/** The main desktop walkthrough, in order. */
export const desktopScenes: Scene[] = [landing];

/** The short phone clip, in order. */
export const phoneScenes: Scene[] = [];

export type { Scene };
