"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Check, Coins, GripVertical, ListChecks, Plus, Sparkles, Split, Users, X } from "lucide-react";
import { createGroupAction, type CreateGroupState } from "@/app/(app)/groups/actions";
import { Card, StatTile } from "@/components/dashboard/card";
import { Badge } from "@/components/ui/badge";
import { Button, IconButton, buttonStyles } from "@/components/ui/button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { GROUP_DESCRIPTION_MAX, GROUP_NAME_MAX, MAX_MEMBERS, MEMBER_NAME_MAX } from "@/lib/domain/group-input";
import { SUPPORTED_CURRENCIES } from "@/lib/money/currencies";
import { useFocusFirstError } from "@/components/ui/use-focus-first-error";
import { FormError } from "./form-error";
import { resilient } from "@/lib/action-failure";

type Row = { key: number; name: string; email: string };

const initialState: CreateGroupState = {};

// The members table: drag handle, name, email, remove. Below `sm` each row
// stacks name over email beside the handle and the remove button, and the
// fields show their labels, so the handle, badge and remove button drop by a
// label's height to line up with the first input.
const ROW_GRID =
  // px-2 keeps the content off the edges of the row's highlight while it's dragged.
  "grid grid-cols-[2.75rem_minmax(0,1fr)_2.75rem] items-start gap-x-2 gap-y-3 px-2 " +
  "sm:grid-cols-[2.75rem_minmax(0,1fr)_minmax(0,1fr)_2.75rem] sm:gap-x-4";

/**
 * Name, currency and the people in the group, with a live setup summary.
 * You are always the first member; others can be name-only (no email or
 * account needed), and their order can be changed by dragging or with the
 * arrow keys. Order decides who gets a leftover cent in an uneven split.
 */
export function NewGroupForm({ defaultCurrency, yourName }: { defaultCurrency: string; yourName: string }) {
  const [state, action] = useActionState(resilient(createGroupAction), initialState);
  const values = state.values;
  const errors = state.fieldErrors;
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state, Boolean(state.error || state.fieldErrors));

  // The name feeds the checklist, so it's controlled (and survives the form reset after a failed submit).
  const [name, setName] = useState("");

  // React resets the form after every submit. Text inputs come back with their
  // defaultValue, but a <select> returns to its first selected option, so the
  // chosen currency is kept in state and put back after each result.
  const [currency, setCurrency] = useState(defaultCurrency);
  const currencyRef = useRef<HTMLSelectElement>(null);
  useEffect(() => {
    if (currencyRef.current) currencyRef.current.value = currency;
  }, [state, currency]);

  // Member rows are controlled, so they survive the form reset after a failed submit.
  const nextKey = useRef(1);
  const [rows, setRows] = useState<Row[]>([{ key: 0, name: "", email: "" }]);
  // The server reports member errors by position, so remember which row was where
  // when the form was sent: errors stay on the right person after a reorder.
  const [submittedKeys, setSubmittedKeys] = useState<number[]>([]);
  const errorsByKey = new Map(
    Object.entries(errors?.members ?? {}).map(([index, rowErrors]) => [submittedKeys[Number(index)], rowErrors]),
  );

  const listRef = useRef<HTMLOListElement>(null);
  // After adding, removing or moving a row, focus goes to this element ([data-focus] value).
  const focusTarget = useRef<string | null>(null);
  useEffect(() => {
    if (focusTarget.current === null) return;
    listRef.current?.querySelector<HTMLElement>(`[data-focus="${focusTarget.current}"]`)?.focus();
    focusTarget.current = null;
  }, [rows]);

  const [announcement, setAnnouncement] = useState("");
  const [draggingKey, setDraggingKey] = useState<number | null>(null);
  const reorderHelpId = useId();

  const labelFor = (row: Row, index: number) => row.name.trim() || `person ${index + 1}`;
  const named = rows.filter((row) => row.name.trim()).length;

  function addRow() {
    const key = nextKey.current++;
    focusTarget.current = `name-${key}`;
    setRows((current) => [...current, { key, name: "", email: "" }]);
  }

  function removeRow(index: number) {
    setRows((current) => {
      const next = current.filter((_, i) => i !== index);
      // Keep focus in the list: move to the row that took this one's place, or the one before.
      const target = next[index] ?? next[index - 1];
      focusTarget.current = target ? `name-${target.key}` : null;
      return next;
    });
  }

  function update(index: number, field: "name" | "email", value: string) {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= rows.length || from === to) return;
    const next = [...rows];
    const [row] = next.splice(from, 1);
    next.splice(to, 0, row);
    setRows(next);
    return next;
  }

  function announceMove(row: Row, to: number, total: number) {
    setAnnouncement(`${labelFor(row, to)} moved to position ${to + 1} of ${total}.`);
  }

  function onHandleKeyDown(event: React.KeyboardEvent, index: number) {
    const to = event.key === "ArrowUp" ? index - 1 : event.key === "ArrowDown" ? index + 1 : null;
    if (to === null) return;
    event.preventDefault();
    const row = rows[index];
    if (move(index, to)) {
      // Moving the row can take focus with it, so put it back on this row's handle.
      focusTarget.current = `handle-${row.key}`;
      announceMove(row, to, rows.length);
    }
  }

  // Pointer dragging. React moves the row's element as it reorders, which drops
  // the handle's pointer capture, so moves and the release are tracked on the
  // window for the length of the drag.
  const dragFrom = useRef(-1);
  function onHandlePointerDown(event: React.PointerEvent<HTMLButtonElement>, key: number, index: number) {
    if (event.button !== 0) return;
    event.preventDefault(); // no text selection while dragging
    dragFrom.current = index;
    setDraggingKey(key);
  }

  useEffect(() => {
    if (draggingKey === null) return;
    const rowItems = () => [...(listRef.current?.querySelectorAll<HTMLElement>("[data-row-key]") ?? [])];

    function onMove(event: PointerEvent) {
      // The row's new position is the number of other rows whose middle is above the pointer.
      const to = rowItems().filter((item) => {
        if (Number(item.dataset.rowKey) === draggingKey) return false;
        const box = item.getBoundingClientRect();
        return box.top + box.height / 2 < event.clientY;
      }).length;
      setRows((current) => {
        const from = current.findIndex((row) => row.key === draggingKey);
        if (from < 0 || from === to) return current;
        const next = [...current];
        const [row] = next.splice(from, 1);
        next.splice(to, 0, row);
        return next;
      });
    }

    function onEnd() {
      const items = rowItems();
      const index = items.findIndex((item) => Number(item.dataset.rowKey) === draggingKey);
      if (index >= 0 && index !== dragFrom.current) {
        const name = items[index].querySelector<HTMLInputElement>('input[name="memberName"]')?.value.trim();
        setAnnouncement(`${name || `Person ${index + 1}`} moved to position ${index + 1} of ${items.length}.`);
      }
      setDraggingKey(null);
    }

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  }, [draggingKey]);

  return (
    <form
      ref={formRef}
      action={action}
      noValidate
      onSubmit={() => setSubmittedKeys(rows.map((row) => row.key))}
      className="flex flex-col gap-6"
    >
      <FormError message={state.error} />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(var(--detail-pane-width),1fr)]">
        <Card
          title="Group details"
          titleId="group-details"
          icon={Users}
          description="Basic information about your group."
          className="xl:self-stretch"
        >
          <div className="flex flex-col gap-4">
            <TextField
              label="Group name"
              name="name"
              required
              autoFocus
              maxLength={GROUP_NAME_MAX}
              placeholder="Trip to Lisbon"
              value={name}
              onChange={(event) => setName(event.target.value)}
              error={errors?.name}
            />
            <TextAreaField
              label="Description"
              name="description"
              maxLength={GROUP_DESCRIPTION_MAX}
              rows={2}
              hint="Optional. What the group is for."
              defaultValue={values?.description}
              error={errors?.description}
            />
            <SelectField
              label="Currency"
              name="currency"
              required
              ref={currencyRef}
              value={currency}
              onChange={(event) => setCurrency(event.target.value)}
              hint="Balances are kept in this currency. Expenses can still be in others. It can't change once there are expenses."
              error={errors?.currency}
            >
              {SUPPORTED_CURRENCIES.map((option) => (
                <option key={option.code} value={option.code}>
                  {option.code} · {option.name}
                </option>
              ))}
            </SelectField>
          </div>
        </Card>

        <Card
          title="Group setup"
          titleId="group-setup"
          icon={Sparkles}
          description="A quick overview and tips for a smooth setup."
          className="xl:self-stretch"
        >
          <dl className="flex flex-wrap gap-3">
            <StatTile icon={Coins} label="Currency">
              <span className="figures">{currency}</span>
            </StatTile>
            <StatTile icon={Split} label="Default split">
              Equal
            </StatTile>
            <StatTile icon={Users} label="Members">
              <span className="figures">{named + 1}</span>
            </StatTile>
          </dl>
          <div className="mt-4 border-t border-border-subtle pt-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold">
              <ListChecks aria-hidden="true" className="size-4 text-text-secondary" />
              Checklist
            </h3>
            <ul className="mt-3 flex flex-col gap-2.5 text-sm">
              <ChecklistItem done={name.trim() !== ""}>Choose a clear group name</ChecklistItem>
              <ChecklistItem done={currency !== ""}>Pick the right currency for your expenses</ChecklistItem>
              <ChecklistItem done={named > 0}>Add the people you&apos;ll share costs with</ChecklistItem>
              <ChecklistItem done={false}>Create the group and start adding expenses</ChecklistItem>
            </ul>
            <p className="mt-3 text-xs text-text-secondary">
              Each expense can still be split another way: exact amounts, percentages or shares.
            </p>
          </div>
        </Card>
      </div>

      <Card
        title="Members"
        titleId="members"
        icon={Users}
        description="Add the people you share costs with. An email is optional: people without an account still take part in splits."
      >
        <p id={reorderHelpId} className="sr-only">
          Drag the handle, or focus it and use the up and down arrow keys, to change the order. When a split
          doesn&apos;t divide evenly, the leftover cent goes to people earlier in the list.
        </p>
        {/* Live region for reorder results. */}
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>

        {/* Column headers for wide screens; each field also has its own (visually hidden) label. */}
        <div
          aria-hidden="true"
          className={cn(
            ROW_GRID,
            "hidden border-b border-border-subtle pb-2 text-xs font-semibold tracking-wide text-text-secondary uppercase sm:grid",
          )}
        >
          <span />
          <span>Name</span>
          <span>Email (optional)</span>
          <span />
        </div>

        <div className={cn(ROW_GRID, "border-b border-border-subtle py-3")}>
          <div className="mt-[1.625rem] flex h-10 items-center justify-center pointer-coarse:h-11 sm:mt-0">
            <Badge>You</Badge>
          </div>
          <TextField
            label="Your name in this group"
            labelClassName="sm:sr-only"
            name="yourName"
            required
            autoComplete="name"
            placeholder="Your name"
            maxLength={MEMBER_NAME_MAX}
            defaultValue={values?.yourName ?? yourName}
            error={errors?.yourName}
          />
          <p className="col-start-2 text-sm text-text-secondary sm:col-start-auto sm:flex sm:h-10 sm:items-center">
            Always in the group, linked to your account.
          </p>
        </div>

        <ol
          ref={listRef}
          aria-label="Other members"
          className="flex flex-col divide-y divide-border-subtle"
        >
          {rows.map((row, index) => {
            const rowErrors = errorsByKey.get(row.key);
            const label = labelFor(row, index);
            const dragging = draggingKey === row.key;
            return (
              // The li carries the divider; the highlight is on the inner grid, so py-1
              // keeps it off the dividers above and below.
              <li key={row.key} data-row-key={row.key} className="py-1">
                <div className={cn(ROW_GRID, "rounded-md py-2", dragging && "bg-bg-tertiary")}>
                <button
                  type="button"
                  data-focus={`handle-${row.key}`}
                  aria-label={`Reorder ${label}, position ${index + 1} of ${rows.length}`}
                  aria-describedby={reorderHelpId}
                  onKeyDown={(event) => onHandleKeyDown(event, index)}
                  onPointerDown={(event) => onHandlePointerDown(event, row.key, index)}
                  className={cn(
                    "row-span-2 mt-[1.625rem] inline-flex size-10 touch-none items-center justify-center rounded-md text-text-secondary hover:bg-bg-tertiary hover:text-text-primary pointer-coarse:size-11 sm:row-span-1 sm:mt-0",
                    dragging ? "cursor-grabbing" : "cursor-grab",
                  )}
                >
                  <GripVertical aria-hidden="true" className="size-4" />
                </button>
                <TextField
                  label={`Person ${index + 1} name`}
                  labelClassName="sm:sr-only"
                  name="memberName"
                  placeholder="Their name"
                  data-focus={`name-${row.key}`}
                  maxLength={MEMBER_NAME_MAX}
                  value={row.name}
                  onChange={(event) => update(index, "name", event.target.value)}
                  error={rowErrors?.name}
                />
                <TextField
                  label={`Person ${index + 1} email (optional)`}
                  labelClassName="sm:sr-only"
                  name="memberEmail"
                  type="email"
                  autoComplete="off"
                  placeholder="name@example.com"
                  className="col-start-2 row-start-2 sm:col-start-auto sm:row-start-auto"
                  value={row.email}
                  onChange={(event) => update(index, "email", event.target.value)}
                  error={rowErrors?.email}
                />
                <IconButton
                  label={`Remove ${label}`}
                  onClick={() => removeRow(index)}
                  className="col-start-3 row-start-1 mt-7 justify-self-end sm:col-start-auto sm:row-start-auto sm:mt-0.5"
                >
                  <X aria-hidden="true" />
                </IconButton>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-3">
          <Button variant="secondary" onClick={addRow} disabled={rows.length + 1 >= MAX_MEMBERS}>
            <Plus aria-hidden="true" />
            Add another person
          </Button>
        </div>
      </Card>

      <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-6">
        <SubmitButton />
        <Link href="/groups" className={buttonStyles({ variant: "secondary" })}>
          Cancel
        </Link>
      </div>
    </form>
  );
}

/** One line of the setup checklist: a status, not a control. */
function ChecklistItem({ done, children }: { done: boolean; children: React.ReactNode }) {
  return (
    <li className={cn("flex items-start gap-2.5", done ? "text-text-primary" : "text-text-secondary")}>
      <span
        aria-hidden="true"
        className={cn(
          "mt-px inline-flex size-4.5 shrink-0 items-center justify-center rounded-sm",
          done ? "bg-accent-solid text-on-accent" : "border border-border",
        )}
      >
        {done && <Check className="size-3.5" strokeWidth={2.5} />}
      </span>
      <span>
        <span className="sr-only">{done ? "Done: " : "To do: "}</span>
        {children}
      </span>
    </li>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} aria-disabled={pending}>
      {pending ? "Creating group…" : "Create group"}
    </Button>
  );
}
