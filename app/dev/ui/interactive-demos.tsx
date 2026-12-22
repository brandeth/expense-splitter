"use client";

import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ChoiceChip } from "@/components/ui/choice-chip";
import { ConfirmDeleteButton } from "@/components/ui/confirm-delete-button";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { GuardedLink, LeaveGuard, useUnsavedChanges } from "@/components/ui/leave-guard";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SheetSelect } from "@/components/ui/sheet-select";
import { useToast } from "@/components/ui/toast";

export function InteractiveDemos() {
  const [open, setOpen] = useState<null | "center" | "sheet">(null);
  const toast = useToast();

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => setOpen("center")}>
        Open dialog
      </Button>
      <Button variant="secondary" onClick={() => setOpen("sheet")}>
        Open sheet
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ tone: "success", title: "Settlement recorded", description: "You paid Alex $45.00." })}
      >
        Success toast
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ tone: "error", title: "Couldn't save the expense", description: "Check your connection and try again." })}
      >
        Error toast
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          toast({
            title: "Want to keep this?",
            description: "The demo resets after a day.",
            action: { label: "Create an account", href: "/sign-up" },
          })
        }
      >
        Toast with a link
      </Button>
      {/* Nothing is deleted here: the demo waits a moment and succeeds. */}
      <ConfirmDeleteButton
        label="Delete payment: Jordan Park paid Alex Chen $20.00"
        title="Delete this payment?"
        description="Jordan Park paid Alex Chen $20.00. Balances go back to how they were before it. This can't be undone."
        confirmLabel="Delete payment"
        done={{ title: "Payment deleted", description: "Jordan Park paid Alex Chen $20.00" }}
        focusAfterId="dialogs-and-toasts"
        onConfirm={() => new Promise((resolve) => setTimeout(() => resolve({}), 600))}
      />

      <Dialog
        open={open !== null}
        onClose={() => setOpen(null)}
        variant={open ?? "center"}
        title="Record a payment"
        description="Jordan Park pays you back."
      >
        <TextField label="Amount" defaultValue="216.47" inputMode="decimal" />
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(null)}>
            Cancel
          </Button>
          <Button onClick={() => setOpen(null)}>Record payment</Button>
        </div>
      </Dialog>
    </div>
  );
}

const PEOPLE = [
  { id: "alex", name: "Alex Chen", color: "#6366F1" },
  { id: "jordan", name: "Jordan Park", color: "#F59E0B" },
  { id: "sam", name: "Sam Rivera", color: "#EC4899" },
];

/** Choice chips (who paid, who's in) and the segmented control (split type). */
export function PickerDemos() {
  const [payer, setPayer] = useState("alex");
  const [inSplit, setInSplit] = useState(["alex", "jordan", "sam"]);
  const [splitType, setSplitType] = useState("equal");

  return (
    <div className="flex flex-col gap-5">
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Paid by (radio chips)</legend>
        <div className="flex flex-wrap gap-2">
          {PEOPLE.map((person) => (
            <ChoiceChip
              key={person.id}
              type="radio"
              name="demo-payer"
              value={person.id}
              checked={payer === person.id}
              onChange={() => setPayer(person.id)}
            >
              <Avatar name={person.name} color={person.color} />
              {person.name}
            </ChoiceChip>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Split between (checkbox chips)</legend>
        <div className="flex flex-wrap gap-2">
          {PEOPLE.map((person) => (
            <ChoiceChip
              key={person.id}
              type="checkbox"
              name="demo-member"
              value={person.id}
              checked={inSplit.includes(person.id)}
              onChange={(event) =>
                setInSplit((current) =>
                  event.target.checked ? [...current, person.id] : current.filter((id) => id !== person.id),
                )
              }
            >
              <Avatar name={person.name} color={person.color} />
              {person.name}
            </ChoiceChip>
          ))}
        </div>
      </fieldset>
      <SegmentedControl
        legend="How to split (segmented control)"
        name="demo-split"
        value={splitType}
        onChange={setSplitType}
        options={[
          { value: "equal", label: "Equal" },
          { value: "exact", label: "Exact" },
          { value: "percentage", label: "Percent" },
          { value: "shares", label: "Shares" },
        ]}
        className="max-w-md"
      />
      <SegmentedControl
        legend="How to split (solid, on phones)"
        name="demo-split-solid"
        tone="solid"
        value={splitType}
        onChange={setSplitType}
        options={[
          { value: "equal", label: "Equal" },
          { value: "exact", label: "Exact" },
          { value: "percentage", label: "Percent" },
          { value: "shares", label: "Shares" },
        ]}
        className="max-w-md"
      />
      <SheetSelect
        title="Split type"
        value={splitType}
        onChange={(next) => setSplitType(next as typeof splitType)}
        options={[
          { value: "equal", label: "Equal" },
          { value: "exact", label: "Exact" },
          { value: "percentage", label: "Percent" },
          { value: "shares", label: "Shares", note: "(relative)" },
        ]}
        className="h-11 rounded-md border border-border bg-surface px-3 text-sm font-medium"
      >
        Sheet select: {splitType}
      </SheetSelect>
      <LeaveGuard title="Discard your changes?" description="They haven't been saved.">
        <LeaveGuardDemo />
      </LeaveGuard>
    </div>
  );
}

/** Type something, then follow the link: it asks first. */
function LeaveGuardDemo() {
  const [text, setText] = useState("");
  useUnsavedChanges(text !== "");
  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      <TextField label="Unsaved text (leave guard)" value={text} onChange={(event) => setText(event.target.value)} />
      <GuardedLink href="/" className="text-sm font-medium text-accent">
        Leave this page
      </GuardedLink>
    </div>
  );
}
