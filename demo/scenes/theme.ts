import type { Scene } from "./types.ts";

/** The theme crossfade, light and back to dark. */
export const theme: Scene = {
  name: "theme",
  needs: "guest",
  async run(d) {
    const { page } = d;
    const option = (name: string) => page.locator("label", { has: page.getByRole("radio", { name }) }).filter({ visible: true }).first();

    await d.caption("Light and dark, both designed", { hold: false });
    await d.click(option("Light"), { settle: 1800 });
    await d.click(option("Dark"), { settle: 1200 });
  },
};
