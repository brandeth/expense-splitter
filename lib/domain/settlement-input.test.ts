import { describe, expect, it } from "vitest";
import { getSampleGroups } from "@/lib/sample-data";
import { convertSettlement } from "./balances";
import {
  isAllSettled,
  maxPayment,
  parseSettlementForm,
  paymentEffect,
  paymentSentence,
  payersOf,
  recipientsOf,
  settlementTotals,
  withSettlement,
  type SettlementFormValues,
} from "./settlement-input";
import type { Group } from "./types";

function sample(name: string): Group {
  const group = getSampleGroups().find((candidate) => candidate.name === name);
  if (!group) throw new Error(`No sample group ${name}`);
  return group;
}

const birthday = sample("Sarah's Birthday Present");
const id = (name: string) => birthday.members.find((member) => member.name.startsWith(name))!.id;
const chloe = id("Chloe");
const ben = id("Ben");

function form(overrides: Partial<SettlementFormValues> = {}): SettlementFormValues {
  return {
    from: chloe,
    to: ben,
    amount: "14.37",
    currency: "USD",
    date: "2024-04-01",
    exchangeRate: "",
    exchangeRateOverridden: false,
    debt: "",
    ...overrides,
  };
}

describe("who can settle", () => {
  it("offers only people who owe as payers and people owed as recipients", () => {
    expect(payersOf(birthday).map((m) => m.id)).toEqual([chloe]);
    expect(recipientsOf(birthday).map((m) => m.id)).toEqual([ben]);
  });

  it("caps a payment at the smaller of the two balances", () => {
    expect(maxPayment(birthday, chloe, ben)).toBe(1437);
    expect(maxPayment(birthday, ben, chloe)).toBeNull();
  });

  it("shows both balances before and after", () => {
    expect(paymentEffect(birthday, chloe, ben, 1000)).toEqual({
      from: { before: -1437, after: -437 },
      to: { before: 1437, after: 437 },
    });
  });
});

describe("parseSettlementForm", () => {
  it("accepts the full debt and settles the group", () => {
    const result = parseSettlementForm(form(), birthday, "2024-04-01");
    expect(result).toEqual({
      ok: true,
      settlement: {
        from: chloe,
        to: ben,
        amount: 1437,
        currency: "USD",
        exchangeRate: 1,
        date: "2024-04-01",
        converted: 1437,
        remaining: 0,
      },
    });
    if (!result.ok) return;
    const after = withSettlement(birthday, { id: "new", ...result.settlement });
    expect(isAllSettled(birthday)).toBe(false);
    expect(isAllSettled(after)).toBe(true);
  });

  it("says what's left after a partial payment", () => {
    const result = parseSettlementForm(form({ amount: "10" }), birthday, "2024-04-01");
    expect(result.ok && result.settlement.remaining).toBe(437);
  });

  it("measures what's left against the suggestion it came from, capped at the real debt", () => {
    expect(parseSettlementForm(form({ amount: "2", debt: "500" }), birthday, "2024-04-01")).toMatchObject({
      settlement: { remaining: 300 },
    });
    expect(parseSettlementForm(form({ amount: "2", debt: "99999" }), birthday, "2024-04-01")).toMatchObject({
      settlement: { remaining: 1237 },
    });
  });

  it("refuses to pay more than is owed, allowing one cent of rounding", () => {
    expect(parseSettlementForm(form({ amount: "14.39" }), birthday, "2024-04-01")).toEqual({
      ok: false,
      errors: { amount: "That's more than needed. Chloe Yun can pay Ben Gutierrez up to $14.37." },
    });
    expect(parseSettlementForm(form({ amount: "14.38" }), birthday, "2024-04-01")).toMatchObject({
      ok: true,
      settlement: { remaining: 0 },
    });
  });

  it("refuses a debt that doesn't exist", () => {
    expect(parseSettlementForm(form({ from: ben, to: chloe }), birthday, "2024-04-01")).toMatchObject({
      ok: false,
      errors: { who: expect.stringMatching(/doesn't owe anything/) },
    });
  });

  it("converts a payment in another currency with its rate", () => {
    expect(parseSettlementForm(form({ currency: "EUR", amount: "13.06" }), birthday, "2024-04-01")).toEqual({
      ok: false,
      errors: { exchangeRate: "Enter the exchange rate." },
    });
    const result = parseSettlementForm(
      form({ currency: "EUR", amount: "13.06", exchangeRate: "1.1" }),
      birthday,
      "2024-04-01",
    );
    expect(result).toMatchObject({ ok: true, settlement: { amount: 1306, exchangeRate: 1.1, converted: 1437, remaining: 0 } });
    expect(parseSettlementForm(form({ currency: "EUR", amount: "20", exchangeRate: "1.1" }), birthday, "2024-04-01")).toMatchObject({
      errors: { amount: expect.stringMatching(/up to \$14\.37 \(in USD\)/) },
    });
  });

  it("checks the amount and the date", () => {
    expect(parseSettlementForm(form({ amount: "", date: "2024-04-03" }), birthday, "2024-04-01")).toEqual({
      ok: false,
      errors: { amount: "Enter how much was paid.", date: "The date can't be in the future." },
    });
  });
});

describe("summaries", () => {
  it("counts payments and what they moved in the group currency", () => {
    const trip = sample("Trip to Japan");
    expect(settlementTotals(trip)).toEqual({
      count: trip.settlements.length,
      moved: trip.settlements.reduce((sum, s) => sum + convertSettlement(s, trip.currency), 0),
    });
    expect(settlementTotals({ ...trip, settlements: [] })).toEqual({ count: 0, moved: 0 });
  });

  it("phrases the confirmation from your point of view", () => {
    const base = { fromName: "Jordan Park", toName: "Alex Chen", amount: "$20.00" };
    expect(paymentSentence({ ...base, fromIsYou: false, toIsYou: true })).toBe("Jordan Park paid you $20.00.");
    expect(paymentSentence({ ...base, fromIsYou: true, toIsYou: false })).toBe("You paid Alex Chen $20.00.");
    expect(paymentSentence({ ...base, fromIsYou: false, toIsYou: false })).toBe("Jordan Park paid Alex Chen $20.00.");
  });
});
