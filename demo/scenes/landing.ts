import type { Scene } from "./types.ts";

/** The landing page, then straight into a sample group through a demo card. */
export const landing: Scene = {
  name: "landing",
  needs: "nothing",
  async run(d) {
    const { page } = d;
    await d.goto("/");
    // The hero's own entrance: the friends sit down, then the bill arrives.
    await d.pause(1400);

    await d.caption("Expense Splitter: split costs in any currency, settle up in fewer payments", { hold: false });
    await d.hover(page.locator(".dinner-split"), 2600);

    await d.caption("Create a group, add expenses, settle up", { hold: false });
    await d.scrollTo(page.locator("#how-it-works"), { block: 0.08 });
    await d.pause(2000);

    await d.caption("Pick a sample group: no sign-up, no email", { hold: false });
    await d.scrollTo(page.locator("#demo-groups"), { block: 0.06 });
    await d.pause(500);
    await d.hover(page.locator("#demo-groups li").first(), 1700);
    await d.click(page.getByRole("link", { name: /Explore trip/ }), { settle: 200 });
    await d.waitForPath(/\/groups\/[^/?#]+$/);
    await d.pause(300);
  },
};
