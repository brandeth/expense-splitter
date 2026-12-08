"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Plus, X } from "lucide-react";
import { createGroupAction, type CreateGroupState } from "@/app/(app)/groups/actions";
import { Button, IconButton } from "@/components/ui/button";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { GROUP_DESCRIPTION_MAX, GROUP_NAME_MAX, MAX_MEMBERS, MEMBER_NAME_MAX } from "@/lib/domain/group-input";
import { SUPPORTED_CURRENCIES } from "@/lib/money/currencies";
import { FormError } from "./form-error";

type Row = { key: number; name: string; email: string };

const initialState: CreateGroupState = {};

/**
 * Name, currency and the people in the group. You are always the first
 * member; others can be name-only (no email or account needed).
 */
export function NewGroupForm({ defaultCurrency, yourName }: { defaultCurrency: string; yourName: string }) {
  const [state, action] = useActionState(createGroupAction, initialState);
  const values = state.values;
  const errors = state.fieldErrors;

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
  const focusKey = useRef<number | null>(null);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    if (focusKey.current === null) return;
    listRef.current?.querySelector<HTMLInputElement>(`[data-row="${focusKey.current}"]`)?.focus();
    focusKey.current = null;
  }, [rows]);

  function addRow() {
    const key = nextKey.current++;
    focusKey.current = key;
    setRows((current) => [...current, { key, name: "", email: "" }]);
  }

  function removeRow(index: number) {
    setRows((current) => {
      const next = current.filter((_, i) => i !== index);
      // Keep focus in the list: move to the row that took this one's place, or the one before.
      const target = next[index] ?? next[index - 1];
      focusKey.current = target ? target.key : null;
      return next;
    });
  }

  function update(index: number, field: "name" | "email", value: string) {
    setRows((current) => current.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-8">
      <FormError message={state.error} />

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-4 font-semibold">Group</legend>
        <TextField
          label="Group name"
          name="name"
          required
          autoFocus
          maxLength={GROUP_NAME_MAX}
          placeholder="Trip to Lisbon"
          defaultValue={values?.name}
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
          {SUPPORTED_CURRENCIES.map((currency) => (
            <option key={currency.code} value={currency.code}>
              {currency.code} · {currency.name}
            </option>
          ))}
        </SelectField>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 font-semibold">Members</legend>
        <p className="text-sm text-text-secondary">
          Add the people you share costs with. An email is optional: people without an account still take part in
          splits.
        </p>
        <TextField
          label="Your name in this group"
          name="yourName"
          required
          autoComplete="name"
          maxLength={MEMBER_NAME_MAX}
          defaultValue={values?.yourName ?? yourName}
          error={errors?.yourName}
        />

        <ol ref={listRef} aria-label="Other members" className="flex flex-col gap-4">
          {rows.map((row, index) => {
            const rowErrors = errors?.members?.[index];
            const label = row.name.trim() || `person ${index + 1}`;
            return (
              <li
                key={row.key}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-3 rounded-md border border-border-subtle p-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:border-0 sm:p-0"
              >
                <TextField
                  label={`Person ${index + 1} name`}
                  name="memberName"
                  data-row={row.key}
                  maxLength={MEMBER_NAME_MAX}
                  value={row.name}
                  onChange={(event) => update(index, "name", event.target.value)}
                  error={rowErrors?.name}
                />
                <TextField
                  label="Email (optional)"
                  name="memberEmail"
                  type="email"
                  autoComplete="off"
                  className="col-start-1 sm:col-start-auto"
                  value={row.email}
                  onChange={(event) => update(index, "email", event.target.value)}
                  error={rowErrors?.email}
                />
                <IconButton
                  label={`Remove ${label}`}
                  onClick={() => removeRow(index)}
                  className="col-start-2 row-start-1 mt-7 sm:col-start-auto sm:row-start-auto"
                >
                  <X aria-hidden="true" />
                </IconButton>
              </li>
            );
          })}
        </ol>
        <div>
          <Button variant="secondary" onClick={addRow} disabled={rows.length + 1 >= MAX_MEMBERS}>
            <Plus aria-hidden="true" />
            Add another person
          </Button>
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-6">
        <SubmitButton />
      </div>
    </form>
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
