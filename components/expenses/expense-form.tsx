"use client";

import { startTransition, useActionState, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert, NotebookPen, Receipt, Users } from "lucide-react";
import { saveExpenseAction, type ExpenseFormState } from "@/app/(app)/groups/[groupId]/expenses/actions";
import { Card } from "@/components/dashboard/card";
import { FormError } from "@/components/groups/form-error";
import { Amount } from "@/components/ui/amount";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonStyles } from "@/components/ui/button";
import { ChoiceChip } from "@/components/ui/choice-chip";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useToast } from "@/components/ui/toast";
import { useOnDone } from "@/components/ui/use-on-done";
import { cn } from "@/lib/cn";
import {
  EXPENSE_DESCRIPTION_MAX,
  EXPENSE_NOTES_MAX,
  prefillValues,
  previewSplit,
  type ExpenseFormValues,
  type SplitPreview,
  type ValueSplitType,
} from "@/lib/domain/expense-input";
import { describeEqualSplit } from "@/lib/domain/splits";
import type { SplitType } from "@/lib/domain/types";
import { SUPPORTED_CURRENCIES } from "@/lib/money/currencies";
import { formatMoney } from "@/lib/money/format";
import type { RatesState } from "@/lib/money/rates";
import { parseAmount } from "@/lib/money/units";
import { ExchangeRateField } from "./exchange-rate-field";

export type ExpenseFormMember = {
  id: string;
  name: string;
  avatarColor: string;
  isYou: boolean;
  /** Left the group, but already in the expense being edited. */
  removed: boolean;
};

const SPLIT_OPTIONS: ReadonlyArray<{ value: SplitType; label: string }> = [
  { value: "equal", label: "Equal" },
  { value: "exact", label: "Exact" },
  { value: "percentage", label: "Percent" },
  { value: "shares", label: "Shares" },
];

const initialState: ExpenseFormState = {};

/**
 * Adding or editing an expense: one form, amount first. The common case (you
 * paid, split equally between everyone) needs only an amount and a
 * description. Who paid, who's in and how it's split are all visible below,
 * with a live preview of each share, and a sentence above Save reads back
 * what will be saved.
 *
 * Every field is controlled and the form is submitted without React's
 * automatic reset, so nothing typed is lost when saving fails.
 */
export function ExpenseForm({
  groupId,
  groupCurrency,
  expenseId,
  initial,
  members,
  categories,
  rates,
  now,
  maxDate,
}: {
  groupId: string;
  groupCurrency: string;
  /** Set when editing; null for a new expense. */
  expenseId: string | null;
  initial: ExpenseFormValues;
  /** Everyone who can pay or share, in group member order. */
  members: ExpenseFormMember[];
  categories: string[];
  rates: RatesState;
  now: number;
  /** The latest date the picker allows (YYYY-MM-DD). */
  maxDate: string;
}) {
  const router = useRouter();
  const toast = useToast();
  const groupHref = `/groups/${groupId}`;
  const [state, formAction, pending] = useActionState(saveExpenseAction.bind(null, groupId, expenseId), initialState);
  const errors = state.fieldErrors;

  const [amount, setAmount] = useState(initial.amount);
  const [currency, setCurrency] = useState(initial.currency);
  const [description, setDescription] = useState(initial.description);
  const [date, setDate] = useState(initial.date);
  const [category, setCategory] = useState(initial.category);
  const [notes, setNotes] = useState(initial.notes);
  const [showNotes, setShowNotes] = useState(initial.notes !== "");
  const [paidBy, setPaidBy] = useState(initial.paidBy);
  const [included, setIncluded] = useState<string[]>(initial.members);
  const [splitType, setSplitType] = useState<SplitType>(initial.splitType);
  // Values are kept per split type, so switching away and back keeps what was typed.
  const [valuesByType, setValuesByType] = useState<Partial<Record<ValueSplitType, Record<string, string>>>>(() =>
    initial.splitType === "equal" ? {} : { [initial.splitType]: initial.values },
  );
  const [submitted, setSubmitted] = useState(false);

  const parsedAmount = parseAmount(amount, currency);
  const amountMinor = parsedAmount.ok ? parsedAmount.minor : null;
  const includedIds = members.filter((member) => included.includes(member.id)).map((member) => member.id);
  const values = splitType === "equal" ? {} : (valuesByType[splitType] ?? {});
  const preview = previewSplit(splitType, amountMinor, currency, includedIds, values);
  const payer = members.find((member) => member.id === paidBy);

  function changeSplitType(next: SplitType) {
    setSplitType(next);
    if (next !== "equal" && !valuesByType[next]) {
      setValuesByType((current) => ({ ...current, [next]: prefillValues(next, amountMinor, currency, includedIds) }));
    }
  }

  function setValue(memberId: string, value: string) {
    if (splitType === "equal") return;
    setValuesByType((current) => ({ ...current, [splitType]: { ...current[splitType], [memberId]: value } }));
  }

  function toggleMember(memberId: string, checked: boolean) {
    setIncluded((current) => (checked ? [...current, memberId] : current.filter((id) => id !== memberId)));
  }

  // After a failed save, focus goes to the first field that needs fixing.
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!state.error) return;
    const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid]');
    (invalid ?? errorRef.current)?.focus();
  }, [state]);

  // Opening the notes field moves focus into it.
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const focusNotes = useRef(false);
  useEffect(() => {
    if (showNotes && focusNotes.current) {
      focusNotes.current = false;
      notesRef.current?.focus();
    }
  }, [showNotes]);

  useOnDone(state.done, () => {
    toast({
      tone: "success",
      title: expenseId ? "Expense updated" : "Expense added",
      description: amountMinor !== null ? `${description.trim()} · ${formatMoney(amountMinor, currency)}` : undefined,
    });
    router.push(groupHref);
  });

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(true);
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
      className="flex flex-col gap-6"
    >
      {/* tabIndex lets focus land here when there's no single field to point at. */}
      <div ref={errorRef} tabIndex={-1} className="outline-none empty:hidden">
        <FormError message={state.error} />
      </div>

      <Card title="Expense" titleId="expense-details" icon={Receipt}>
        <div className="flex flex-col gap-5">
          <AmountField
            amount={amount}
            onAmountChange={setAmount}
            currency={currency}
            onCurrencyChange={setCurrency}
            autoFocus={!expenseId}
            amountError={errors?.amount}
            currencyError={errors?.currency}
          />

          <TextField
            label="What was it for?"
            name="description"
            required
            maxLength={EXPENSE_DESCRIPTION_MAX}
            placeholder="Dinner at Ichiran"
            autoComplete="off"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            error={errors?.description}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Date"
              name="date"
              type="date"
              required
              max={maxDate}
              value={date}
              onChange={(event) => setDate(event.target.value)}
              error={errors?.date}
            />
            <SelectField
              label="Category"
              name="category"
              required
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              error={errors?.category}
            >
              {categories.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </SelectField>
          </div>

          {showNotes ? (
            <TextAreaField
              ref={notesRef}
              label="Note"
              name="notes"
              rows={2}
              maxLength={EXPENSE_NOTES_MAX}
              hint="Optional. Anything the group should know."
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              error={errors?.notes}
            />
          ) : (
            <div>
              <Button
                variant="ghost"
                size="sm"
                className="-ml-3"
                onClick={() => {
                  focusNotes.current = true;
                  setShowNotes(true);
                }}
              >
                <NotebookPen aria-hidden="true" />
                Add a note
              </Button>
            </div>
          )}

          {currency !== groupCurrency && (
            <div className="border-t border-border-subtle pt-5">
              <ExchangeRateField
                key={currency}
                from={currency}
                to={groupCurrency}
                amountMinor={amountMinor}
                rates={rates}
                now={now}
                defaultRate={currency === initial.currency && expenseId ? Number(initial.exchangeRate) : undefined}
                defaultOverridden={currency === initial.currency ? initial.exchangeRateOverridden : false}
                error={errors?.exchangeRate}
              />
            </div>
          )}
          {currency === groupCurrency && (
            <>
              <input type="hidden" name="exchangeRate" value="1" />
              <input type="hidden" name="exchangeRateOverridden" value="false" />
            </>
          )}
        </div>
      </Card>

      <Card title="Who paid and who's in" titleId="expense-split" icon={Users}>
        <div className="flex flex-col gap-6">
          <fieldset aria-describedby={errors?.paidBy ? "paid-by-error" : undefined}>
            <legend className="mb-2 text-sm font-medium">Paid by</legend>
            <div className="flex flex-wrap gap-2">
              {members.map((member) => (
                <ChoiceChip
                  key={member.id}
                  type="radio"
                  name="paidBy"
                  value={member.id}
                  checked={paidBy === member.id}
                  onChange={() => setPaidBy(member.id)}
                  aria-invalid={errors?.paidBy ? true : undefined}
                >
                  <Avatar name={member.name} color={member.avatarColor} size="md" />
                  <MemberLabel member={member} />
                </ChoiceChip>
              ))}
            </div>
            {errors?.paidBy && (
              <p id="paid-by-error" className="mt-2 text-sm text-error">
                {errors.paidBy}
              </p>
            )}
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Split between</legend>
            {/* min-h matches the button, so the row doesn't jump when it appears. */}
            <div className="-mt-1 mb-2 flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-1 pointer-coarse:min-h-11">
              <p aria-live="polite" className="figures text-sm text-text-secondary">
                {includedIds.length} of {members.length} selected
              </p>
              {includedIds.length < members.length && (
                <Button variant="ghost" size="sm" className="-mr-3" onClick={() => setIncluded(members.map((m) => m.id))}>
                  Select everyone
                </Button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {members.map((member) => (
                <ChoiceChip
                  key={member.id}
                  type="checkbox"
                  name="member"
                  value={member.id}
                  checked={included.includes(member.id)}
                  onChange={(event) => toggleMember(member.id, event.target.checked)}
                >
                  <Avatar name={member.name} color={member.avatarColor} size="md" />
                  <MemberLabel member={member} />
                </ChoiceChip>
              ))}
            </div>
          </fieldset>

          <SegmentedControl
            legend="How to split"
            name="splitType"
            value={splitType}
            options={SPLIT_OPTIONS}
            onChange={changeSplitType}
          />

          <SplitBreakdown
            splitType={splitType}
            members={members.filter((member) => included.includes(member.id))}
            currency={currency}
            values={values}
            preview={preview}
            onValueChange={setValue}
            valueErrors={!preview.ok && preview.valueErrors ? preview.valueErrors : errors?.values}
          />

          <SplitStatus
            preview={preview}
            splitType={splitType}
            amountMinor={amountMinor}
            currency={currency}
            count={includedIds.length}
            showAsError={submitted && Boolean(errors?.split)}
          />
        </div>
      </Card>

      <div className="flex flex-col gap-4 border-t border-border-subtle pt-6">
        <ReadBack
          payer={payer}
          amountMinor={amountMinor}
          currency={currency}
          splitType={splitType}
          count={includedIds.length}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={pending} aria-disabled={pending}>
            {pending ? "Saving…" : expenseId ? "Save changes" : "Add expense"}
          </Button>
          <Link href={groupHref} className={buttonStyles({ variant: "secondary" })}>
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}

function MemberLabel({ member }: { member: ExpenseFormMember }) {
  return (
    <span>
      {member.isYou ? "You" : member.name}
      {member.removed && <span className="font-normal text-text-secondary"> (left)</span>}
    </span>
  );
}

/** The amount, large and first, with its currency beside it. */
function AmountField({
  amount,
  onAmountChange,
  currency,
  onCurrencyChange,
  autoFocus,
  amountError,
  currencyError,
}: {
  amount: string;
  onAmountChange: (value: string) => void;
  currency: string;
  onCurrencyChange: (value: string) => void;
  autoFocus: boolean;
  amountError?: string;
  currencyError?: string;
}) {
  const id = useId();
  return (
    <div className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] items-start gap-3">
      <SelectField
        label="Currency"
        name="currency"
        required
        value={currency}
        onChange={(event) => onCurrencyChange(event.target.value)}
        error={currencyError}
      >
        {SUPPORTED_CURRENCIES.map((option) => (
          <option key={option.code} value={option.code}>
            {option.code}
          </option>
        ))}
      </SelectField>
      <div className="flex min-w-0 flex-col gap-1.5">
        <label htmlFor={id} className="text-sm font-medium">
          Amount
          <span aria-hidden="true" className="ml-0.5 text-error">
            *
          </span>
        </label>
        <input
          id={id}
          name="amount"
          inputMode="decimal"
          autoComplete="off"
          required
          aria-required
          autoFocus={autoFocus}
          placeholder={currency === "JPY" ? "0" : "0.00"}
          value={amount}
          onChange={(event) => onAmountChange(event.target.value)}
          aria-invalid={amountError ? true : undefined}
          aria-describedby={amountError ? `${id}-error` : undefined}
          className={cn(
            "figures h-10 w-full rounded-md border border-border bg-surface px-3 text-xl font-semibold text-text-primary transition-colors pointer-coarse:h-11 sm:text-2xl",
            "placeholder:text-text-tertiary hover:border-text-tertiary focus-visible:border-accent aria-invalid:border-error",
          )}
        />
        {amountError && (
          <p id={`${id}-error`} className="text-sm text-error">
            {amountError}
          </p>
        )}
      </div>
    </div>
  );
}

const VALUE_LABELS: Record<ValueSplitType, (name: string) => string> = {
  exact: (name) => `Amount for ${name}`,
  percentage: (name) => `Percentage for ${name}`,
  shares: (name) => `Shares for ${name}`,
};

/** One row per person in the split: their input (unless equal) and their share. */
function SplitBreakdown({
  splitType,
  members,
  currency,
  values,
  preview,
  onValueChange,
  valueErrors,
}: {
  splitType: SplitType;
  members: ExpenseFormMember[];
  currency: string;
  values: Record<string, string>;
  preview: SplitPreview;
  onValueChange: (memberId: string, value: string) => void;
  valueErrors?: Record<string, string>;
}) {
  if (members.length === 0) return null;
  const shares = preview.ok ? new Map(preview.splits.map((split) => [split.memberId, split.amount])) : null;

  return (
    <ul aria-label="Each person's share" className="divide-y divide-border-subtle rounded-md border border-border-subtle">
      {members.map((member) => {
        const name = member.isYou ? "you" : member.name;
        const error = valueErrors?.[member.id];
        const share = shares?.get(member.id);
        return (
          <li key={member.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
            <Avatar name={member.name} color={member.avatarColor} size="sm" />
            <span className="min-w-0 flex-1 truncate text-sm">{member.isYou ? "You" : member.name}</span>
            {splitType !== "equal" && (
              <ValueInput
                type={splitType}
                currency={currency}
                label={VALUE_LABELS[splitType](name)}
                name={`value:${member.id}`}
                value={values[member.id] ?? ""}
                onChange={(value) => onValueChange(member.id, value)}
                error={error}
              />
            )}
            {splitType !== "exact" && (
              <span className="w-24 text-right text-sm">
                {share !== undefined ? (
                  <Amount minor={share} currency={currency} className="font-semibold" />
                ) : (
                  <>
                    <span aria-hidden="true" className="text-text-tertiary">
                      —
                    </span>
                    <span className="sr-only">Not worked out yet</span>
                  </>
                )}
              </span>
            )}
            {error && (
              <p id={`value-${member.id}-error`} className="basis-full text-right text-sm text-error">
                {error}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ValueInput({
  type,
  currency,
  label,
  name,
  value,
  onChange,
  error,
}: {
  type: ValueSplitType;
  currency: string;
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const id = useId();
  const suffix = type === "percentage" ? "%" : type === "exact" ? currency : null;
  return (
    <span className="flex items-center gap-1.5">
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        name={name}
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name.replace(":", "-")}-error` : undefined}
        className={cn(
          "figures h-9 w-24 rounded-md border border-border bg-surface px-2 text-right text-sm text-text-primary transition-colors pointer-coarse:h-11",
          "placeholder:text-text-tertiary hover:border-text-tertiary focus-visible:border-accent aria-invalid:border-error",
        )}
      />
      {suffix && (
        <span aria-hidden="true" className="figures w-8 text-xs text-text-secondary">
          {suffix}
        </span>
      )}
    </span>
  );
}

/**
 * Under the breakdown: the equal split in words, a confirmation that the
 * numbers add up, or what's still wrong. Announced politely as it changes.
 */
function SplitStatus({
  preview,
  splitType,
  amountMinor,
  currency,
  count,
  showAsError,
}: {
  preview: SplitPreview;
  splitType: SplitType;
  amountMinor: number | null;
  currency: string;
  count: number;
  showAsError: boolean;
}) {
  let message: string;
  if (preview.ok) {
    if (splitType === "equal" && amountMinor !== null) message = describeEqualSplit(amountMinor, currency, count);
    else if (splitType === "percentage") message = "Percentages add up to 100%.";
    else if (splitType === "shares") {
      const total = preview.splits.reduce((sum, split) => sum + (split.shares ?? 0), 0);
      message = `${total} ${total === 1 ? "share" : "shares"} in total.`;
    }
    else message = `Amounts add up to ${formatMoney(amountMinor ?? 0, currency)}.`;
  } else {
    message = preview.message;
  }
  const isError = !preview.ok && preview.code !== "no-amount" && showAsError;
  return (
    // Focusable, so a failed save can move focus here when the split is what needs fixing.
    <p
      aria-live="polite"
      tabIndex={-1}
      data-invalid={isError || undefined}
      className={cn("flex items-start gap-2 text-sm", isError ? "text-error" : "text-text-secondary")}
    >
      {isError && <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />}
      <span className={cn(preview.ok && "figures")}>{message}</span>
    </p>
  );
}

const SPLIT_PHRASES: Record<SplitType, string> = {
  equal: "equally",
  exact: "by exact amounts",
  percentage: "by percentage",
  shares: "by shares",
};

/**
 * "You paid $24.50, split equally between 4 people." States what Save will
 * record, so a wrong payer or a slipped digit is easy to catch.
 */
function ReadBack({
  payer,
  amountMinor,
  currency,
  splitType,
  count,
}: {
  payer?: ExpenseFormMember;
  amountMinor: number | null;
  currency: string;
  splitType: SplitType;
  count: number;
}) {
  if (!payer || amountMinor === null || count === 0) return null;
  const people = count === 1 ? "1 person" : `${count} people`;
  return (
    <p className="text-sm">
      <span className="font-semibold">{payer.isYou ? "You" : payer.name}</span> paid{" "}
      <Amount minor={amountMinor} currency={currency} className="font-semibold" />, split {SPLIT_PHRASES[splitType]}{" "}
      between {people}.
    </p>
  );
}
