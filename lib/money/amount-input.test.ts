import { describe, expect, it } from "vitest";
import { editAmount, groupThousands } from "./amount-input";
import { parseAmount } from "./units";

/** Edits written with | for the cursor: what the input shows after the edit. */
function edit(before: string, after: string, forward = false): string {
  const caret = after.indexOf("|");
  const result = editAmount(before, after.replace("|", ""), caret, forward);
  return `${result.display.slice(0, result.caret)}|${result.display.slice(result.caret)}`;
}

describe("groupThousands", () => {
  it("adds commas and keeps decimals as typed", () => {
    expect(groupThousands("")).toBe("");
    expect(groupThousands("999")).toBe("999");
    expect(groupThousands("1000")).toBe("1,000");
    expect(groupThousands("123231")).toBe("123,231");
    expect(groupThousands("30807.75")).toBe("30,807.75");
    expect(groupThousands("1234567.")).toBe("1,234,567.");
    expect(groupThousands("1234.5678")).toBe("1,234.5678");
  });

  it("leaves anything that isn't a plain number alone", () => {
    expect(groupThousands(".5")).toBe(".5");
    expect(groupThousands("12a45")).toBe("12a45");
    expect(groupThousands("1.2.3")).toBe("1.2.3");
    expect(groupThousands("-1234")).toBe("-1234");
  });
});

describe("editAmount", () => {
  it("keeps the cursor at the end while typing", () => {
    expect(edit("123", "1234|")).toBe("1,234|");
    expect(edit("123,231", "123,231.|")).toBe("123,231.|");
    expect(edit("123,231.5", "123,231.50|")).toBe("123,231.50|");
  });

  it("keeps the cursor after the same digit in the middle", () => {
    expect(edit("1,234", "19|,234")).toBe("19|,234");
    expect(edit("123,456", "1239|,456")).toBe("1,239|,456");
    expect(edit("1,234", "|,234")).toBe("|234");
    expect(edit("1,234,567", "1,23|,567")).toBe("123|,567");
  });

  it("deletes the digit beside a comma instead of the comma", () => {
    expect(edit("1,234", "1|234")).toBe("|234");
    expect(edit("123,456", "123|456")).toBe("12|,456");
    expect(edit("123,456", "123|456", true)).toBe("12,3|56");
  });

  it("ignores a typed comma and handles paste and clearing", () => {
    expect(edit("1", "1,|")).toBe("1|");
    expect(edit("", "1,234,567.89|")).toBe("1,234,567.89|");
    expect(edit("1,234", "|")).toBe("|");
  });

  it("gives the form a value that parses to the same amount", () => {
    expect(editAmount("123,23", "123,231", 7).value).toBe("123231");
    expect(parseAmount(groupThousands("123231"), "USD")).toEqual({ ok: true, minor: 12323100 });
    expect(parseAmount(groupThousands("4850"), "JPY")).toEqual({ ok: true, minor: 4850 });
  });
});
