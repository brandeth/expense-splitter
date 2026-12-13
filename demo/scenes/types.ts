import type { Director } from "../lib/director.ts";

export type Scene = {
  /** Used with --scene. Kebab-case. */
  name: string;
  /**
   * What the scene expects before it starts. "guest" means signed in to a
   * fresh demo: when the scene is recorded on its own, the runner sets that
   * up off camera; in a full run the earlier scenes have already done it.
   */
  needs: "nothing" | "guest";
  run(director: Director): Promise<void>;
};
