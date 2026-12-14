import { addExpense } from "./add-expense.ts";
import { endCard } from "./end-card.ts";
import { filters } from "./filters.ts";
import { group } from "./group.ts";
import { landing } from "./landing.ts";
import { settleUp } from "./settle-up.ts";
import { theme } from "./theme.ts";
import type { Scene } from "./types.ts";

/** The desktop walkthrough, in order. */
export const desktopScenes: Scene[] = [landing, group, addExpense, filters, settleUp, theme, endCard];

export type { Scene };
