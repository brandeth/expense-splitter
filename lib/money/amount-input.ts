/** Commas while typing: "1234567.5" is shown as "1,234,567.5", and stays "1234567.5" in the form's state. */

function withoutCommas(text: string): string {
  return text.replace(/,/g, "");
}

/**
 * A typed amount with thousands separators, decimals exactly as typed ("1234."
 * -> "1,234."). Anything that isn't a plain number comes back untouched, so a
 * mistake stays visible for the form to point out.
 */
export function groupThousands(value: string): string {
  const match = /^(\d+)(\.\d*)?$/.exec(value);
  if (!match) return value;
  return match[1].replace(/\B(?=(\d{3})+$)/g, ",") + (match[2] ?? "");
}

export type AmountEdit = {
  /** The amount without commas, for the form's state. */
  value: string;
  /** The amount with commas, for the input. */
  display: string;
  /** Where the cursor belongs in `display`. */
  caret: number;
};

/**
 * Works out an edit to an amount input: what it's worth, how to show it and
 * where the cursor goes, which is after the same digit as before, however many
 * commas came or went.
 *
 * Commas belong to the formatting, so deleting one deletes the digit next to it
 * instead; otherwise the comma would come straight back and the key would seem dead.
 */
export function editAmount(
  /** What the input showed before the edit. */
  before: string,
  /** What it holds now, with the cursor at `caret`. */
  text: string,
  caret: number,
  /** The Delete key rather than Backspace. */
  forward = false,
): AmountEdit {
  let value = withoutCommas(text);
  let digitsBefore = withoutCommas(text.slice(0, caret)).length;

  if (text.length === before.length - 1 && value === withoutCommas(before)) {
    const removed = forward ? digitsBefore : digitsBefore - 1;
    if (removed >= 0) {
      value = value.slice(0, removed) + value.slice(removed + 1);
      digitsBefore = removed;
    }
  }

  const display = groupThousands(value);
  let position = 0;
  for (let seen = 0; seen < digitsBefore && position < display.length; position++) {
    if (display[position] !== ",") seen++;
  }
  return { value, display, caret: position };
}
