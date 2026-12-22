"use client";

import { createElement, useId, useRef, type RefObject } from "react";
import { Calendar, ChevronDown, ChevronRight, CircleX, NotebookPen, Plus, User } from "lucide-react";
import { CategoryIcon, categoryIcon } from "@/components/dashboard/category-icon";
import { Amount } from "@/components/ui/amount";
import { AmountInput } from "@/components/ui/amount-input";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CurrencyCode } from "@/components/ui/currency-code";
import { TextAreaField, TextField } from "@/components/ui/field";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SheetSelect, type SheetSelectOption } from "@/components/ui/sheet-select";
import { cn } from "@/lib/cn";
import { CATEGORY_MAX } from "@/lib/domain/categories";
import {
  EXPENSE_DESCRIPTION_MAX,
  EXPENSE_NOTES_MAX,
  sumSplitValues,
  type ExpenseFieldErrors,
  type SplitPreview,
} from "@/lib/domain/expense-input";
import type { SplitType } from "@/lib/domain/types";
import { groupThousands } from "@/lib/money/amount-input";
import { SUPPORTED_CURRENCIES } from "@/lib/money/currencies";
import { currencySymbol } from "@/lib/money/format";
import {
  formatWeight,
  NEW_CATEGORY,
  NotYet,
  ReadBack,
  SPLIT_OPTIONS,
  SplitStatus,
  VALUE_LABELS,
  ValueInput,
  type ExpenseFormMember,
} from "./split-parts";

export type PhoneFieldsProps = {
  groupCurrency: string;
  members: ExpenseFormMember[];
  categories: string[];
  maxDate: string;
  errors?: ExpenseFieldErrors;

  amount: string;
  onAmountChange: (value: string) => void;
  amountMinor: number | null;
  autoFocus: boolean;
  currency: string;
  onCurrencyChange: (value: string) => void;
  /** The exchange rate field, for an expense in another currency. */
  rateField: React.ReactNode;

  description: string;
  onDescriptionChange: (value: string) => void;
  date: string;
  onDateChange: (value: string) => void;
  category: string;
  /** Null while picking from the list; the name being typed otherwise. */
  newCategory: string | null;
  /** A category from the list, or NEW_CATEGORY. */
  onPickCategory: (value: string) => void;
  onNewCategoryChange: (value: string) => void;
  notes: string;
  showNotes: boolean;
  onShowNotes: () => void;
  onNotesChange: (value: string) => void;

  paidBy: string;
  onPaidByChange: (memberId: string) => void;
  splitType: SplitType;
  onSplitTypeChange: (type: SplitType) => void;
  included: readonly string[];
  onToggleMember: (memberId: string, checked: boolean) => void;
  onIncludedChange: (memberIds: string[]) => void;
  values: Record<string, string>;
  onValueChange: (memberId: string, value: string) => void;
  valueErrors?: Record<string, string>;
  preview: SplitPreview;
  /** Show a split that doesn't add up as an error: only after a try at saving. */
  showSplitError: boolean;

  pending: boolean;
  saveLabel: string;
};

/**
 * The expense form on a phone: one screen of compact rows instead of cards, in
 * the order you'd say it (how much, what for, who paid, how it's split), with
 * Save always in reach at the bottom. Typing and dates use the phone's own
 * keyboard, number pad and date picker; category, payer and currency open a
 * sheet, because a native list can't show icons, avatars or a second column.
 * Each row is the control, so a tap anywhere on it opens the picker.
 *
 * It holds no state; the form does, and shares it with the wide layout.
 */
export function PhoneFields({
  newCategoryRef,
  notesRef,
  ...props
}: PhoneFieldsProps & {
  newCategoryRef: RefObject<HTMLInputElement | null>;
  notesRef: RefObject<HTMLTextAreaElement | null>;
}) {
  const { errors, members } = props;
  return (
    <>
      <AmountCard {...props} />

      {props.rateField}

      <div className={cn(card, "divide-y divide-border-subtle")}>
        <DescriptionRow value={props.description} onChange={props.onDescriptionChange} error={errors?.description} />
        <DateRow value={props.date} max={props.maxDate} onChange={props.onDateChange} error={errors?.date} />
        <PickerRow
          label="Category"
          icon={createElement(categoryIcon(props.newCategory === null ? props.category : ""))}
          name={props.newCategory === null ? "category" : undefined}
          value={props.newCategory === null ? props.category : NEW_CATEGORY}
          onChange={props.onPickCategory}
          options={[
            ...props.categories.map((option) => ({
              value: option,
              label: option,
              leading: <CategoryIcon category={option} />,
            })),
            {
              value: NEW_CATEGORY,
              label: "New category…",
              leading: (
                <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center text-accent">
                  <Plus className="size-5" />
                </span>
              ),
            },
          ]}
          display={props.newCategory === null ? props.category : "New category"}
          error={props.newCategory === null ? errors?.category : undefined}
        />
        {props.newCategory !== null && (
          <TextField
            ref={newCategoryRef}
            className="px-4 py-3"
            label="New category name"
            name="category"
            required
            maxLength={CATEGORY_MAX}
            autoComplete="off"
            placeholder="Coffee, Gifts, Pets…"
            hint="Saved for everyone in this group when you save the expense."
            value={props.newCategory}
            onChange={(event) => props.onNewCategoryChange(event.target.value)}
            error={errors?.category}
          />
        )}
        {props.showNotes ? (
          <TextAreaField
            ref={notesRef}
            className="px-4 py-3"
            label="Note"
            optional
            name="notes"
            rows={1}
            maxRows={6}
            maxLength={EXPENSE_NOTES_MAX}
            placeholder="e.g. Paid with the group card"
            value={props.notes}
            onChange={(event) => props.onNotesChange(event.target.value)}
            error={errors?.notes}
          />
        ) : (
          <button
            type="button"
            onClick={props.onShowNotes}
            className="flex min-h-12 w-full items-center gap-3 rounded-b-lg px-4 text-left font-medium text-accent focus-visible:-outline-offset-2"
          >
            <NotebookPen aria-hidden="true" className="size-5 shrink-0" />
            Add a note
          </button>
        )}
      </div>

      <div className={card}>
        <PayerRow members={members} value={props.paidBy} onChange={props.onPaidByChange} error={errors?.paidBy} />
      </div>

      <SegmentedControl
        legend="How to split"
        // Not `splitType`: until the page is ready the wide layout's radios are in this form too.
        name="phoneSplitType"
        tone="solid"
        value={props.splitType}
        options={SPLIT_OPTIONS}
        onChange={props.onSplitTypeChange}
      />
      <input type="hidden" name="splitType" value={props.splitType} />

      <SplitList {...props} />

      <SaveBar {...props} />
    </>
  );
}

const card = "rounded-lg border border-border bg-surface";
/** The focus ring goes around the whole row, inside its card, because the control in it has no edges of its own. */
const rowFocus = "has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-focus";

function RowError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="px-4 pb-3 text-sm text-error">
      {message}
    </p>
  );
}

function AmountCard({
  amount,
  onAmountChange,
  autoFocus,
  currency,
  onCurrencyChange,
  groupCurrency,
  errors,
}: PhoneFieldsProps) {
  const id = useId();
  const symbol = currencySymbol(currency);
  // Long amounts shrink to fit instead of running under the currency. The mono font is
  // 0.6em a character; one extra leaves room for the cursor.
  const characters = symbol.length + Math.max(groupThousands(amount).length, 4) + 1;
  const fontSize = `clamp(1.125rem, calc(100cqw / ${(characters * 0.6).toFixed(1)}), 1.875rem)`;
  const amountError = errors?.amount;
  const currencyError = errors?.currency;
  return (
    <div
      className={cn(
        "rounded-lg border bg-surface px-4 py-3 transition-colors focus-within:border-accent",
        // Around the card, because the input has no edges of its own and a ring on it would cut through the symbol.
        "has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-focus",
        amountError || currencyError ? "border-error" : "border-accent/40",
      )}
    >
      <div className="flex items-center gap-3">
        <div className="@container min-w-0 flex-1">
          <label htmlFor={id} className="text-sm font-medium text-text-secondary">
            Amount
          </label>
          <div className="figures flex h-13 items-center font-bold" style={{ fontSize }}>
            <span aria-hidden="true" className="text-text-secondary">
              {symbol}
            </span>
            <AmountInput
              id={id}
              name="amount"
              enterKeyHint="next"
              required
              aria-required
              autoFocus={autoFocus}
              placeholder={currency === "JPY" ? "0" : "0.00"}
              value={amount}
              onValueChange={onAmountChange}
              aria-invalid={amountError ? true : undefined}
              aria-describedby={amountError ? `${id}-error` : `${id}-hint`}
              className="h-full w-full min-w-0 bg-transparent placeholder:text-text-tertiary focus-visible:outline-none"
            />
          </div>
        </div>
        <SheetSelect
          title="Currency"
          name="currency"
          value={currency}
          onChange={onCurrencyChange}
          options={currencyOptions(groupCurrency)}
          invalid={Boolean(currencyError)}
          describedBy={currencyError ? `${id}-currency-error` : undefined}
          className={cn(
            "inline-flex h-11 shrink-0 items-center gap-2 rounded-md border bg-bg-tertiary px-3 font-medium",
            currencyError ? "border-error" : "border-border",
          )}
        >
          <span className="sr-only">Currency </span>
          {currency}
          <ChevronDown aria-hidden="true" className="size-4 text-text-secondary" />
        </SheetSelect>
      </div>
      {amountError ? (
        <p id={`${id}-error`} className="mt-1 text-sm text-error">
          {amountError}
        </p>
      ) : (
        <p id={`${id}-hint`} className="mt-1 text-sm text-text-secondary">
          Group balances are kept in <CurrencyCode code={groupCurrency} />.
        </p>
      )}
      {currencyError && (
        <p id={`${id}-currency-error`} className="mt-1 text-sm text-error">
          {currencyError}
        </p>
      )}
    </div>
  );
}

/** The group's own currency first, since most expenses are in it. */
function currencyOptions(groupCurrency: string): SheetSelectOption[] {
  return [...SUPPORTED_CURRENCIES]
    .sort((a, b) => Number(b.code === groupCurrency) - Number(a.code === groupCurrency))
    .map(({ code, name }) => ({
      value: code,
      label: name,
      note: code === groupCurrency ? "(group currency)" : undefined,
      leading: <span className="w-12 shrink-0 font-semibold">{code}</span>,
    }));
}

function DescriptionRow({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className={cn("rounded-t-lg", rowFocus)}>
      <label htmlFor={id} className="block px-4 pt-2.5 text-sm font-medium text-text-secondary">
        What was it for?
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name="description"
          required
          aria-required
          maxLength={EXPENSE_DESCRIPTION_MAX}
          placeholder="Dinner at Ichiran"
          autoComplete="off"
          enterKeyHint="done"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-11 w-full bg-transparent pr-12 pb-1.5 pl-4 text-base placeholder:text-text-tertiary focus-visible:outline-none"
        />
        {value !== "" && (
          <button
            type="button"
            aria-label="Clear description"
            onClick={() => {
              onChange("");
              // Straight back to typing, with the keyboard still up.
              inputRef.current?.focus();
            }}
            className="absolute right-1 bottom-0.5 inline-flex size-11 items-center justify-center rounded-md text-text-secondary"
          >
            <CircleX aria-hidden="true" className="size-5" />
          </button>
        )}
      </div>
      <RowError id={`${id}-error`} message={error} />
    </div>
  );
}

/**
 * The native date input, stretched over the row. Its text stays visible, in the
 * phone's own format, so typing a date with a keyboard still works; `date-row`
 * (app/globals.css) spreads the button that opens the picker over all of it.
 */
function DateRow({
  value,
  max,
  onChange,
  error,
}: {
  value: string;
  max: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  const id = useId();
  return (
    <div className={rowFocus}>
      <div className="relative flex h-12 items-center">
        <label htmlFor={id} className="pointer-events-none absolute left-4 flex items-center gap-3 font-medium">
          <Calendar aria-hidden="true" className="size-5 shrink-0 text-accent" />
          Date
        </label>
        <input
          id={id}
          type="date"
          name="date"
          required
          aria-required
          max={max}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="date-row h-full w-full pr-10 pl-28 text-base text-text-secondary focus-visible:outline-none"
        />
        <ChevronRight aria-hidden="true" className="pointer-events-none absolute right-4 size-4 text-text-secondary" />
      </div>
      <RowError id={`${id}-error`} message={error} />
    </div>
  );
}

/** A row that names a field and its current choice, and opens the list of options in a sheet. */
function PickerRow({
  label,
  icon,
  name,
  value,
  options,
  onChange,
  display,
  chevron = "right",
  error,
  className,
}: {
  label: string;
  icon: React.ReactNode;
  name?: string;
  value: string;
  options: SheetSelectOption[];
  onChange: (value: string) => void;
  /** The current choice, as text, with an avatar if it has one. */
  display: React.ReactNode;
  chevron?: "right" | "down";
  error?: string;
  className?: string;
}) {
  const id = useId();
  const Chevron = chevron === "right" ? ChevronRight : ChevronDown;
  return (
    <div className={cn(rowFocus, className)}>
      <SheetSelect
        title={label}
        name={name}
        value={value}
        options={options}
        onChange={onChange}
        invalid={Boolean(error)}
        describedBy={error ? `${id}-error` : undefined}
        className="flex min-h-12 w-full items-center gap-3 px-4 text-left focus-visible:outline-none"
      >
        <span aria-hidden="true" className="inline-flex shrink-0 text-accent [&_svg]:size-5">
          {icon}
        </span>
        <span className="shrink-0 font-medium">{label}</span>{" "}
        <span className="flex min-w-0 flex-1 items-center justify-end gap-2.5 text-text-secondary">{display}</span>
        <Chevron aria-hidden="true" className="size-4 shrink-0 text-text-secondary" />
      </SheetSelect>
      <RowError id={`${id}-error`} message={error} />
    </div>
  );
}

function memberName(member: ExpenseFormMember): string {
  return member.isYou ? "You" : member.name;
}

function PayerRow({
  members,
  value,
  onChange,
  error,
}: {
  members: ExpenseFormMember[];
  value: string;
  onChange: (memberId: string) => void;
  error?: string;
}) {
  const payer = members.find((member) => member.id === value);
  return (
    <PickerRow
      label="Paid by"
      icon={<User />}
      name="paidBy"
      value={payer ? value : ""}
      options={members.map((member) => ({
        value: member.id,
        label: memberName(member),
        note: member.removed ? "(left)" : undefined,
        leading: <Avatar name={member.name} color={member.avatarColor} size="md" />,
      }))}
      onChange={onChange}
      chevron="down"
      error={error}
      className="rounded-lg"
      display={
        payer ? (
          <>
            <Avatar name={payer.name} color={payer.avatarColor} size="md" />
            <span className="truncate text-text-primary">{memberName(payer)}</span>
          </>
        ) : (
          "Choose who paid"
        )
      }
    />
  );
}

/**
 * Who's in and what each person owes, in one list: the wide layout's member
 * chips and share table together. People left out stay in place, dimmed, so
 * they're one tap from coming back.
 */
function SplitList({
  members,
  included,
  onToggleMember,
  onIncludedChange,
  splitType,
  currency,
  amountMinor,
  values,
  onValueChange,
  valueErrors,
  preview,
  showSplitError,
}: PhoneFieldsProps) {
  const id = useId();
  const shares = preview.ok ? new Map(preview.splits.map((split) => [split.memberId, split.amount])) : null;
  const total = preview.ok ? preview.splits.reduce((sum, split) => sum + split.amount, 0) : null;
  const includedIds = members.filter((member) => included.includes(member.id)).map((member) => member.id);
  const everyone = includedIds.length === members.length;
  // For an equal split the rows already say it all, so the message only speaks up when something's wrong.
  const quiet = splitType === "equal" && (preview.ok || preview.code === "no-amount");

  return (
    <div className="flex flex-col gap-3">
      {/* The legend floats for the same reason as the wide layout's: it can't be a flex item. */}
      <fieldset className="flow-root min-w-0">
        <legend className="float-left flex min-h-11 items-center gap-2 text-sm font-medium">
          Split between
          <span aria-live="polite" className="figures font-normal text-text-secondary">
            {includedIds.length} of {members.length}
            <span className="sr-only"> selected</span>
          </span>
        </legend>
        <Button
          variant="ghost"
          size="sm"
          className="float-right -mr-3 text-accent!"
          onClick={() => onIncludedChange(everyone ? [] : members.map((member) => member.id))}
        >
          {everyone ? "Deselect all" : "Select all"}
        </Button>

        <div className={cn(card, "clear-both")}>
          <ul className="divide-y divide-border-subtle">
            {members.map((member) => {
              const isIn = included.includes(member.id);
              const error = isIn ? valueErrors?.[member.id] : undefined;
              const share = shares?.get(member.id);
              const shareFigure = !isIn ? (
                <span className="text-text-secondary">Not in</span>
              ) : share !== undefined ? (
                <Amount minor={share} currency={currency} className="font-semibold text-text-primary" />
              ) : (
                <NotYet />
              );
              return (
                <li key={member.id} className={cn("relative px-4 py-1.5 first:rounded-t-lg", rowFocus)}>
                  <div className="flex min-h-11 items-center gap-3">
                    {/* The label's ::after covers the row, so a tap anywhere but the input switches the person. */}
                    <label className="flex min-w-0 flex-1 items-center gap-3 after:absolute after:inset-0">
                      <input
                        type="checkbox"
                        name="member"
                        value={member.id}
                        // Just the name: the label also holds the share.
                        aria-labelledby={`${id}-${member.id}`}
                        checked={isIn}
                        onChange={(event) => onToggleMember(member.id, event.target.checked)}
                        className="size-5 shrink-0 accent-accent-solid focus-visible:outline-none"
                      />
                      <Avatar
                        name={member.name}
                        color={member.avatarColor}
                        size="md"
                        className={isIn ? undefined : "grayscale"}
                      />
                      <span className="flex min-w-0 flex-col">
                        <span id={`${id}-${member.id}`} className={cn("truncate", !isIn && "text-text-secondary")}>
                          {memberName(member)}
                          {member.removed && <span className="text-text-secondary"> (left)</span>}
                        </span>
                        {/* Beside an input, the share goes under the name, so neither squeezes the other out. */}
                        {isIn && (splitType === "percentage" || splitType === "shares") && (
                          <span className="text-sm">{shareFigure}</span>
                        )}
                      </span>
                    </label>
                    {/* An exact amount is the share, so it isn't shown twice. */}
                    {(splitType === "equal" || !isIn) && <span className="shrink-0 text-sm">{shareFigure}</span>}
                    {isIn && splitType !== "equal" && (
                      <span className="relative z-10 shrink-0">
                        <ValueInput
                          type={splitType}
                          currency={currency}
                          label={VALUE_LABELS[splitType](member.isYou ? "you" : member.name)}
                          name={`value:${member.id}`}
                          value={values[member.id] ?? ""}
                          onChange={(value) => onValueChange(member.id, value)}
                          error={error}
                          hideCurrency
                        />
                      </span>
                    )}
                  </div>
                  {error && (
                    <p id={`value-${member.id}-error`} className="pb-1.5 text-right text-xs text-error">
                      {error}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
          <SplitTotal
            splitType={splitType}
            currency={currency}
            total={total}
            typed={splitType === "equal" ? null : sumSplitValues(splitType, values, includedIds, currency)}
          />
        </div>
      </fieldset>

      <SplitStatus
        // Stays mounted while hidden, so screen readers hear it the moment it changes.
        className={quiet ? "sr-only" : undefined}
        preview={preview}
        splitType={splitType}
        amountMinor={amountMinor}
        currency={currency}
        count={includedIds.length}
        showAsError={showSplitError}
      />
    </div>
  );
}

/** "Total 100% $64.00": what was typed adds up too, so a mismatch shows where it happened. */
function SplitTotal({
  splitType,
  currency,
  total,
  typed,
}: {
  splitType: SplitType;
  currency: string;
  total: number | null;
  /** The sum of the typed values, or null for an equal split or when they can't be added. */
  typed: number | null;
}) {
  return (
    <p className="flex min-h-12 items-center gap-3 rounded-b-lg border-t border-border bg-bg-secondary px-4 font-semibold">
      <span className="flex-1">Total</span>
      {splitType === "exact" ? (
        typed !== null ? (
          <Amount minor={typed} currency={currency} className="font-bold" />
        ) : (
          <NotYet />
        )
      ) : (
        <>
          {splitType !== "equal" && typed !== null && (
            <span className="figures text-sm font-normal text-text-secondary">
              {formatWeight(typed)}
              {splitType === "percentage" ? "%" : typed === 1 ? " share" : " shares"}
            </span>
          )}
          {total !== null ? <Amount minor={total} currency={currency} className="font-bold" /> : <NotYet />}
        </>
      )}
    </p>
  );
}

/** Save, kept in reach at the bottom of the screen, under what it's about to record. */
function SaveBar({
  members,
  paidBy,
  amountMinor,
  currency,
  splitType,
  included,
  pending,
  saveLabel,
}: PhoneFieldsProps) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 -mb-6 flex flex-col gap-2.5 border-t border-border-subtle bg-bg-primary px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-6 sm:px-6">
      <p className="text-sm">
        <ReadBack
          payer={members.find((member) => member.id === paidBy)}
          amountMinor={amountMinor}
          currency={currency}
          splitType={splitType}
          count={members.filter((member) => included.includes(member.id)).length}
        />
      </p>
      <Button type="submit" size="lg" className="h-12 w-full" disabled={pending} aria-disabled={pending}>
        {pending ? "Saving…" : saveLabel}
      </Button>
    </div>
  );
}
