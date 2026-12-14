import type { Scene } from "./types.ts";

/** A partial payment, then a nearly settled group reaching "All settled up!". */
export const settleUp: Scene = {
  name: "settle-up",
  needs: "guest",
  async run(d) {
    const { page } = d;
    // Next keeps earlier pages in the DOM, hidden, so pick the visible card.
    const settleCard = () => page.locator("#settle-up").filter({ visible: true }).first();
    await d.ensureGroup("Trip to Japan");

    await d.caption("Settle up in the fewest payments", { hold: false });
    await d.scrollToTop();
    const record = page.getByRole("button", { name: /^Record payment: .* owes you/ }).first();
    await d.hover(settleCard(), 1000);
    await d.click(record);

    const dialog = page.getByRole("dialog");
    await d.caption("Paid only part? Record what was paid", { hold: false });
    await d.type(dialog.getByRole("textbox", { name: "Amount" }), "100");
    await d.hover(dialog.getByText(/still owed/), 1600);
    await d.click(dialog.getByRole("button", { name: /^Record \$/ }), { settle: 1400 });

    await d.caption("Sarah's Birthday Present has one payment left", { hold: false });
    await d.openGroup("Sarah's Birthday Present");
    await d.hover(settleCard(), 800);
    await d.click(page.getByRole("button", { name: /^Record payment:/ }).first());
    await d.pause(900);
    await d.click(page.getByRole("dialog").getByRole("button", { name: /^Record \$/ }), { settle: 300 });
    await page.getByText("All settled up!").filter({ visible: true }).first().waitFor();
    await d.caption("All settled up!", { hold: false });
    await d.hover(settleCard(), 2200);
  },
};
