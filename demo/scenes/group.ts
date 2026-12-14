import type { Scene } from "./types.ts";

/** The group page: your balance first, then mixed-currency activity. */
export const group: Scene = {
  name: "group",
  needs: "guest",
  async run(d) {
    const { page } = d;
    await d.ensureGroup("Trip to Japan");

    await d.caption("Your balance first, in words and as a signed figure", { hold: false });
    await d.hover(page.locator('[aria-labelledby="your-balance"]').filter({ visible: true }).first(), 2000);

    await d.caption("Dollars, yen and euros, each kept at the rate it was entered", { hold: false });
    const yenRow = page.locator("main li").filter({ hasText: "¥", visible: true }).first();
    await d.hover(yenRow, 2400);
  },
};
