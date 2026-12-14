import type { Scene } from "./types.ts";

/** Filtering Activity by category, with the breakdown following. */
export const filters: Scene = {
  name: "filters",
  needs: "guest",
  async run(d) {
    const { page } = d;
    await d.ensureGroup("Trip to Japan");
    const bar = page.getByRole("search", { name: "Filter activity" });

    await d.caption("Filter by category, date or member", { hold: false });
    await d.scrollTo(bar, { block: 0.12 });
    await d.select(bar.getByRole("combobox").first(), "Food & Drink");
    await page.getByRole("list", { name: "Active filters" }).waitFor();
    await d.pause(1000);

    await d.caption("The spending breakdown follows the filter", { hold: false });
    await d.scrollTo(page.getByRole("heading", { name: "Spending by category" }), { block: 0.2 });
    await d.pause(1800);

    await d.hideCaption();
    await d.click(page.getByRole("button", { name: /^Remove filter:/ }).first());
    await d.pause(500);
  },
};
