import type { Scene } from "./types.ts";

/** Adding an expense in yen, split by shares, with the live preview. */
export const addExpense: Scene = {
  name: "add-expense",
  needs: "guest",
  async run(d) {
    const { page } = d;
    await d.ensureGroup("Trip to Japan");

    await d.click(page.getByRole("main").getByRole("link", { name: "Add expense" }).first(), { settle: 200 });
    await d.waitForPath(/\/expenses\/new$/);

    await d.caption("Add an expense in any currency", { hold: false });
    await d.select(page.getByRole("combobox", { name: "Currency" }), "JPY");
    await d.type(page.getByRole("textbox", { name: "Amount" }), "12000");
    await d.type(page.getByRole("textbox", { name: "What was it for?" }), "Sushi dinner in Ginza");
    await d.select(page.getByRole("combobox", { name: /^Category/ }), "Food & Drink");

    await d.caption("Split it equally, by exact amounts, by percent or by shares", { hold: false });
    await d.click(page.locator('label:has(input[value="shares"])').filter({ visible: true }));
    // Everyone starts at one share: give yourself two.
    await d.type(page.getByRole("textbox", { name: "Shares for you" }), "2");

    await d.caption("Every share updates live, converted to the group's dollars", { hold: false });
    await d.hover(page.getByRole("heading", { name: "Expense summary" }), 2000);

    await d.click(page.getByRole("button", { name: "Add expense" }), { settle: 200 });
    await d.waitForPath(/\/groups\/[^/?#]+$/);
    await d.caption("Saved, and every balance follows", { hold: false });
    await d.pause(1400);
  },
};
