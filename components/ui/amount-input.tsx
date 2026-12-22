"use client";

import { editAmount, groupThousands } from "@/lib/money/amount-input";

/**
 * A text input for a number, with commas added as you type: "1234567" shows as
 * "1,234,567". `value` and `onValueChange` have no commas; what the form posts
 * does, and the parsers (`parseAmount`, `parseSplitValue`) skip them.
 */
export function AmountInput({
  value,
  onValueChange,
  ...props
}: Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "inputMode"> & {
  value: string;
  onValueChange: (value: string) => void;
}) {
  const shown = groupThousands(value);
  return (
    <input
      autoComplete="off"
      {...props}
      inputMode="decimal"
      value={shown}
      onChange={(event) => {
        const input = event.currentTarget;
        const forward = (event.nativeEvent as InputEvent).inputType === "deleteContentForward";
        const edit = editAmount(shown, input.value, input.selectionStart ?? input.value.length, forward);
        // Shown here rather than on the next render: when only a comma was typed nothing
        // renders, and React putting the old text back would send the cursor to the end.
        input.value = edit.display;
        input.setSelectionRange(edit.caret, edit.caret);
        onValueChange(edit.value);
      }}
    />
  );
}
