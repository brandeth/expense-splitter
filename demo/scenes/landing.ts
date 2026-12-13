import type { Scene } from "./types.ts";

/** The landing page, then into the guest demo. */
export const landing: Scene = {
  name: "landing",
  needs: "nothing",
  async run(d) {
    const { page } = d;
    await d.goto("/");
    await d.pause(600);

    await d.caption("Expense Splitter: split expenses, settle up, stay friends");
    await d.hover(page.getByRole("heading", { level: 1 }), 400);

    await d.caption("The hero is the real Trip to Japan group, worked out by the app's own code", { hold: false });
    await d.hover(page.locator("figure").first(), 2600);

    await d.caption("Every highlight is a figure computed from the sample data", { hold: false });
    await d.scrollTo(page.getByRole("heading", { name: "The money part, handled" }), { block: 0.12 });
    await d.pause(2800);

    await d.hideCaption();
    await d.scrollToTop();
    await d.pause(400);

    const tryAsGuest = page.getByRole("main").getByRole("button", { name: "Try as Guest" }).first();
    await d.caption("No email needed: try it as a guest", { hold: false });
    await d.click(tryAsGuest, { settle: 200 });
    await d.waitForPath("/groups");
    await d.pause(500);

    await d.caption("Five sample groups, yours to change. The demo resets after a day");
    await d.hideCaption();
  },
};
