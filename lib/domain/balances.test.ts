import { describe, expect, it } from "vitest";
import { getSampleGroup, getSampleGroups } from "@/lib/sample-data";
import {
  computeBalances,
  computeDirectDebts,
  convertExpense,
  isSettled,
  suggestSettlements,
  summarizeGroup,
  summarizeMember,
  validateSettlement,
} from "./balances";
import type { Group } from "./types";

function group(id: string): Group {
  const found = getSampleGroup(id);
  if (!found) throw new Error(`missing sample group ${id}`);
  return found;
}

const balancesOf = (g: Group) => Object.fromEntries(computeBalances(g));

/** Records every suggested payment, as if everyone settled up. */
function settleEverything(g: Group): Group {
  const settlements = suggestSettlements(g).map((payment, i) => ({
    id: `test_${i}`,
    from: payment.from,
    to: payment.to,
    amount: payment.amount,
    currency: g.currency,
    exchangeRate: 1,
    date: "2030-01-01T00:00:00Z",
  }));
  return { ...g, settlements: [...g.settlements, ...settlements] };
}

describe("every sample group", () => {
  for (const g of getSampleGroups()) {
    describe(g.name, () => {
      it("has balances that sum to exactly zero", () => {
        const total = [...computeBalances(g).values()].reduce((a, b) => a + b, 0);
        expect(total).toBe(0);
      });

      it("converts each expense so its shares sum to its converted total", () => {
        for (const expense of g.expenses) {
          const converted = convertExpense(expense, g.currency);
          expect(converted.shares.reduce((sum, s) => sum + s.amount, 0), expense.id).toBe(converted.total);
        }
      });

      it("is fully settled after the suggested payments", () => {
        const settled = settleEverything(g);
        expect([...computeBalances(settled).values()].every(isSettled)).toBe(true);
        expect(suggestSettlements(settled)).toEqual([]);
        expect(summarizeGroup(settled).allSettled).toBe(true);
      });

      it("needs at most members - 1 payments", () => {
        expect(suggestSettlements(g).length).toBeLessThanOrEqual(g.members.length - 1);
      });
    });
  }
});

describe("Trip to Japan (mixed JPY, USD and EUR)", () => {
  const japan = group("grp_japan_2024");

  it("converts every expense with its stored rate", () => {
    expect(summarizeGroup(japan)).toEqual({
      totalSpent: 275125,
      expenseCount: 13,
      settlementCount: 2,
      allSettled: false,
    });
  });

  it("applies the USD and JPY partial settlements", () => {
    expect(balancesOf(japan)).toEqual({ mem_alex: 21646, mem_jordan: -21949, mem_sam: -31509, mem_taylor: 31812 });
  });

  it("summarizes a member's paid and share", () => {
    expect(summarizeMember(japan, "mem_alex")).toEqual({ paid: 112304, share: 75658, balance: 21646 });
  });

  it("suggests the payments that square everyone up", () => {
    expect(suggestSettlements(japan)).toEqual([
      { from: "mem_sam", to: "mem_taylor", amount: 31509 },
      { from: "mem_jordan", to: "mem_alex", amount: 21646 },
      { from: "mem_jordan", to: "mem_taylor", amount: 303 },
    ]);
  });

  it("leaves Taylor out of Osaka Castle (excluded member)", () => {
    const castle = japan.expenses.find((e) => e.id === "exp_010");
    expect(castle?.splits.map((s) => s.memberId)).not.toContain("mem_taylor");
  });
});

describe("Apartment 4B (recurring, unequal rent)", () => {
  const apartment = group("grp_apt_4b");

  it("splits rent $1,400 / $1,100 / $1,100", () => {
    const rent = apartment.expenses.find((e) => e.id === "exp_101");
    expect(rent?.splits.map((s) => s.amount)).toEqual([140000, 110000, 110000]);
  });

  it("was fully settled at the end of January", () => {
    const january: Group = {
      ...apartment,
      expenses: apartment.expenses.filter((e) => e.date < "2024-02-01"),
    };
    expect(summarizeGroup(january).allSettled).toBe(true);
  });

  it("has February outstanding", () => {
    expect(balancesOf(apartment)).toEqual({ mem_riley: 226709, mem_casey: -113898, mem_drew: -112811 });
  });
});

describe("Office Lunch Crew (no settlements yet)", () => {
  it("has only expense-driven balances", () => {
    expect(balancesOf(group("grp_office_lunch"))).toEqual({
      mem_mia: 1950,
      mem_noah: -3568,
      mem_priya: 5398,
      mem_ethan: -3780,
    });
  });
});

describe("Sarah's Birthday Present (nearly settled)", () => {
  const birthday = group("grp_birthday");

  it("leaves one small debt: Chloe owes Ben $14.37", () => {
    expect(balancesOf(birthday)).toEqual({ mem_olivia: 0, mem_ben: 1437, mem_chloe: -1437, mem_marcus: 0 });
    expect(suggestSettlements(birthday)).toEqual([{ from: "mem_chloe", to: "mem_ben", amount: 1437 }]);
  });

  it("keeps direct debts separate from what to pay", () => {
    // Olivia and Marcus are both at $0, but directly Olivia still owes Marcus.
    expect(computeDirectDebts(birthday)).toContainEqual({ from: "mem_olivia", to: "mem_marcus", amount: 3562 });
  });

  it("validates a settlement against the balances", () => {
    expect(validateSettlement(birthday, { from: "mem_chloe", to: "mem_ben", amount: 1437 })).toEqual({
      ok: true,
      maxAmount: 1437,
    });
    expect(validateSettlement(birthday, { from: "mem_chloe", to: "mem_ben", amount: 500 })).toEqual({
      ok: true,
      maxAmount: 1437,
    });
    expect(validateSettlement(birthday, { from: "mem_chloe", to: "mem_ben", amount: 1438 })).toEqual({
      ok: false,
      message: "That's more than needed. Chloe Yun can pay Ben Gutierrez up to $14.37.",
    });
    expect(validateSettlement(birthday, { from: "mem_ben", to: "mem_chloe", amount: 100 })).toEqual({
      ok: false,
      message: "Ben Gutierrez doesn't owe anything right now.",
    });
    expect(validateSettlement(birthday, { from: "mem_chloe", to: "mem_olivia", amount: 100 })).toEqual({
      ok: false,
      message: "Olivia Hayes isn't owed anything right now.",
    });
    expect(validateSettlement(birthday, { from: "mem_chloe", to: "mem_chloe", amount: 100 })).toMatchObject({
      ok: false,
    });
    expect(validateSettlement(birthday, { from: "mem_chloe", to: "mem_ben", amount: 0 })).toMatchObject({ ok: false });
    expect(validateSettlement(birthday, { from: "mem_chloe", to: "nobody", amount: 100 })).toMatchObject({ ok: false });
  });
});

describe("Camping Weekend (5 members, name-only member)", () => {
  const camping = group("grp_camping");

  it("includes Dev, who has no account, like anyone else", () => {
    expect(camping.members.find((m) => m.id === "mem_dev")?.email).toBeUndefined();
    expect(balancesOf(camping)).toEqual({
      mem_jake: 17779,
      mem_lily: 7929,
      mem_omar: -8696,
      mem_rachel: -7897,
      mem_dev: -9115,
    });
  });

  it("gives Jake a $0.00 share of the gas he drove for", () => {
    const gas = camping.expenses.find((e) => e.id === "exp_404");
    expect(gas?.splits.find((s) => s.memberId === "mem_jake")?.amount).toBe(0);
  });
});

describe("isSettled", () => {
  it("treats a cent or less as settled", () => {
    expect(isSettled(0)).toBe(true);
    expect(isSettled(1)).toBe(true);
    expect(isSettled(-1)).toBe(true);
    expect(isSettled(2)).toBe(false);
  });
});
