import type { Scene } from "./types.ts";

/** The closing card. */
export const endCard: Scene = {
  name: "end-card",
  needs: "nothing",
  async run(d) {
    await d.endCard({
      title: "Expense Splitter",
      tagline: "Split expenses. Settle up. Stay friends.",
      points: ["Any currency", "Four ways to split", "Fewest payments", "Try it as a guest"],
      stack: "Next.js · React · TypeScript · Supabase · Tailwind CSS",
      link: d.link,
    });
  },
};
