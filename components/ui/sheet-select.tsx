"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { Dialog } from "./dialog";

export type SheetSelectOption = {
  value: string;
  label: string;
  /** A quiet note after the label, such as "(left)". */
  note?: string;
  /** Shown before the label: an icon tile, an avatar, a currency code. */
  leading?: React.ReactNode;
};

/**
 * A single choice from a list that slides up from the bottom of a phone, for
 * lists where a picture helps you choose and a native list can't show one.
 * One tap chooses and closes. For plain text lists, use a native select.
 *
 * The trigger draws itself from `children`, which must include the field's name
 * and the current choice as text: together they're the button's name. The choice
 * is posted as `name`. The options are buttons rather than radios, because arrow
 * keys on a radio choose right away, which would close the list under someone
 * browsing it with a keyboard.
 */
export function SheetSelect({
  title,
  name,
  value,
  options,
  onChange,
  invalid = false,
  describedBy,
  className,
  children,
}: {
  title: string;
  /** Leave out when another field posts the value. */
  name?: string;
  value: string;
  options: readonly SheetSelectOption[];
  /** Called only when the choice changes. */
  onChange: (value: string) => void;
  /** Marks the trigger, so a failed submit can move focus to it. */
  invalid?: boolean;
  /** The id of the error message. */
  describedBy?: string;
  className?: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.some((option) => option.value === value);

  function choose(next: string) {
    setOpen(false);
    if (next !== value) onChange(next);
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-describedby={describedBy}
        data-invalid={invalid ? "" : undefined}
        onClick={(event) => {
          // iOS doesn't focus a button on tap, and closing returns focus to whatever had it:
          // often a text field, which would bring the keyboard back up.
          event.currentTarget.focus();
          setOpen(true);
        }}
        className={className}
      >
        {children}
      </button>
      {name && <input type="hidden" name={name} value={value} />}

      <Dialog open={open} onClose={() => setOpen(false)} title={title} variant="sheet">
        <ul className="-mx-2 divide-y divide-border-subtle pb-[env(safe-area-inset-bottom)]">
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value}>
                <button
                  type="button"
                  aria-current={isSelected ? "true" : undefined}
                  // Opens on the current choice, scrolled into view in a long list.
                  data-autofocus={isSelected || (!selected && index === 0) ? "" : undefined}
                  onClick={() => choose(option.value)}
                  className="flex min-h-13 w-full items-center gap-3 rounded-md px-2 text-left hover:bg-bg-tertiary focus-visible:-outline-offset-2"
                >
                  {option.leading}
                  <span className={cn("min-w-0 flex-1 truncate", isSelected && "font-semibold")}>
                    {option.label}
                    {option.note && <span className="font-normal text-text-secondary"> {option.note}</span>}
                  </span>
                  {isSelected && <Check aria-hidden="true" className="size-5 shrink-0 text-accent" />}
                </button>
              </li>
            );
          })}
        </ul>
      </Dialog>
    </>
  );
}
