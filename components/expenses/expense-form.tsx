"use client";

import { createElement, startTransition, useActionState, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChartColumn, Info, Layers, NotebookPen, Receipt, Users, Wallet } from "lucide-react";
import { saveExpenseAction, type ExpenseFormState } from "@/app/(app)/groups/[groupId]/expenses/actions";
import { Card, StatTile } from "@/components/dashboard/card";
import { categoryIcon } from "@/components/dashboard/category-icon";
import { FormError } from "@/components/groups/form-error";
import { Amount } from "@/components/ui/amount";
import { Avatar } from "@/components/ui/avatar";
import { Button, buttonStyles } from "@/components/ui/button";
import { ChoiceChip } from "@/components/ui/choice-chip";
import { CurrencyCode } from "@/components/ui/currency-code";
import { SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { GuardedLink, useUnsavedChanges } from "@/components/ui/leave-guard";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useToast } from "@/components/ui/toast";
import { usePhoneLayout } from "@/components/ui/use-phone-layout";
import { useFocusFirstError } from "@/components/ui/use-focus-first-error";
import { AmountField } from "./amount-field";
import { useOnDone } from "@/components/ui/use-on-done";
import { cn } from "@/lib/cn";
import {
  EXPENSE_DESCRIPTION_MAX,
  EXPENSE_NOTES_MAX,
  expenseChanged,
  prefillValues,
  previewSplit,
  sumSplitValues,
  type ExpenseFormValues,
  type SplitPreview,
  type ValueSplitType,
} from "@/lib/domain/expense-input";
import { CATEGORY_MAX } from "@/lib/domain/categories";
import type { SplitType } from "@/lib/domain/types";
import { currencySymbol, formatMoney } from "@/lib/money/format";
import type { RatesState } from "@/lib/money/rates";
import { convertMinor, parseAmount } from "@/lib/money/units";
import { ExchangeRateField, type RateDraft } from "./exchange-rate-field";
import { PhoneFields } from "./phone-fields";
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
import { resilient } from "@/lib/action-failure";

export type { ExpenseFormMember };

const initialState: ExpenseFormState = {};

/**
 * Adding or editing an expense: one form, amount first. The common case (you
 * paid, split equally between everyone) needs only an amount and a
 * description. On wide screens the details sit beside a live summary (total,
 * split type, people, and a sentence reading back what Save will record), with
 * who paid and who's in below: the choices on the left, each person's share in
 * a table on the right. Tablets stack them in working order, with the summary
 * last, just above Save. The summary has no controls, so tab order and reading
 * order follow the DOM: details, split, summary. Phones get their own layout,
 * PhoneFields, over the same state.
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
  const [state, formAction, pending] = useActionState(resilient(saveExpenseAction.bind(null, groupId, expenseId)), initialState);
  const errors = state.fieldErrors;
  const layout = usePhoneLayout();

  const [amount, setAmount] = useState(initial.amount);
  const [currency, setCurrency] = useState(initial.currency);
  const [description, setDescription] = useState(initial.description);
  const [date, setDate] = useState(initial.date);
  const [category, setCategory] = useState(initial.category);
  // A new custom category being typed (null while picking from the list). Saved with the expense.
  const [newCategory, setNewCategory] = useState<string | null>(null);
  const newCategoryRef = useRef<HTMLInputElement>(null);
  const focusNewCategory = useRef(false);
  useEffect(() => {
    if (newCategory === null || !focusNewCategory.current) return;
    focusNewCategory.current = false;
    newCategoryRef.current?.focus();
  }, [newCategory]);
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
  // A rate set by hand, kept here so turning a phone sideways (which swaps the layout) doesn't lose it.
  const [rateDraft, setRateDraft] = useState<(RateDraft & { currency: string }) | null>(null);

  const parsedAmount = parseAmount(amount, currency);
  const amountMinor = parsedAmount.ok ? parsedAmount.minor : null;
  const includedIds = members.filter((member) => included.includes(member.id)).map((member) => member.id);
  const values = splitType === "equal" ? {} : (valuesByType[splitType] ?? {});
  const preview = previewSplit(splitType, amountMinor, currency, includedIds, values);
  const payer = members.find((member) => member.id === paidBy);
  // The rate the exchange-rate field currently holds, for the summary's converted total.
  const [rate, setRate] = useState<number | null>(currency === groupCurrency ? 1 : Number(initial.exchangeRate) || null);
  const convertedMinor =
    amountMinor === null || currency === groupCurrency
      ? amountMinor
      : rate
        ? convertMinor(amountMinor, currency, rate, groupCurrency)
        : null;

  const changed =
    // Back on the automatic rate is no change, unless the saved rate was set by hand.
    (rateDraft !== null && (rateDraft.overriding || initial.exchangeRateOverridden)) ||
    expenseChanged(initial, {
      amount,
      currency,
      description,
      date,
      category: newCategory ?? category,
      notes,
      paidBy,
      splitType,
      members: included,
      values,
    });
  const finish = useUnsavedChanges(changed);

  function changeCurrency(next: string) {
    setCurrency(next);
    setRateDraft(null);
    if (next === groupCurrency) setRate(1);
  }

  function pickCategory(next: string) {
    if (next === NEW_CATEGORY) {
      focusNewCategory.current = true;
      setNewCategory("");
    } else {
      setNewCategory(null);
      setCategory(next);
    }
  }

  function openNotes() {
    focusNotes.current = true;
    setShowNotes(true);
  }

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

  // After a failed save, focus goes to the first field that needs fixing (or the split status, or the message).
  const formRef = useRef<HTMLFormElement>(null);
  useFocusFirstError(formRef, state, Boolean(state.error));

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
    finish();
    router.push(groupHref);
  });

  const valueErrors = !preview.ok && preview.valueErrors ? preview.valueErrors : errors?.values;
  const showSplitError = submitted && Boolean(errors?.split);
  const rateField =
    currency === groupCurrency ? null : (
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
        onRateChange={setRate}
        draft={rateDraft?.currency === currency ? rateDraft : null}
        onDraftChange={(draft) => setRateDraft({ ...draft, currency })}
      />
    );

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
      className="flex flex-col gap-4 md:gap-6"
    >
      <FormError message={state.error} />
      {currency === groupCurrency && (
        <>
          <input type="hidden" name="exchangeRate" value="1" />
          <input type="hidden" name="exchangeRateOverridden" value="false" />
        </>
      )}

      {layout !== "wide" && (
        <div className="flex flex-col gap-4 md:hidden">
          <PhoneFields
            groupCurrency={groupCurrency}
            members={members}
            categories={categories}
            maxDate={maxDate}
            errors={errors}
            amount={amount}
            onAmountChange={setAmount}
            amountMinor={amountMinor}
            autoFocus={!expenseId}
            currency={currency}
            onCurrencyChange={changeCurrency}
            rateField={rateField}
            description={description}
            onDescriptionChange={setDescription}
            date={date}
            onDateChange={setDate}
            category={category}
            newCategory={newCategory}
            newCategoryRef={newCategoryRef}
            onPickCategory={pickCategory}
            onNewCategoryChange={setNewCategory}
            notes={notes}
            notesRef={notesRef}
            showNotes={showNotes}
            onShowNotes={openNotes}
            onNotesChange={setNotes}
            paidBy={paidBy}
            onPaidByChange={setPaidBy}
            splitType={splitType}
            onSplitTypeChange={changeSplitType}
            included={included}
            onToggleMember={toggleMember}
            onIncludedChange={setIncluded}
            values={values}
            onValueChange={setValue}
            valueErrors={valueErrors}
            preview={preview}
            showSplitError={showSplitError}
            pending={pending}
            saveLabel={expenseId ? "Save changes" : "Save expense"}
          />
        </div>
      )}

      {layout !== "phone" && (
        <div className="flex flex-col gap-6 max-md:hidden">
          {/*
            One column, in DOM order: details, split, summary. From xl the summary moves
            beside the details and the split spans the width below. The summary has no
            controls, so keyboard order stays details, split, Save.
          */}
          <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.25fr)_minmax(var(--detail-pane-width),1fr)]">
            <Card title="Expense details" titleId="expense-details" icon={Receipt} className="xl:col-start-1 xl:row-start-1">
              <div className="flex flex-col gap-4">
                <AmountField
                  amount={amount}
                  onAmountChange={setAmount}
                  currency={currency}
                  onCurrencyChange={changeCurrency}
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
                    name={newCategory === null ? "category" : undefined}
                    required
                    icon={createElement(categoryIcon(newCategory === null ? category : ""))}
                    value={newCategory === null ? category : NEW_CATEGORY}
                    onChange={(event) => pickCategory(event.target.value)}
                    error={newCategory === null ? errors?.category : undefined}
                  >
                    {categories.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                    <option value={NEW_CATEGORY}>New category…</option>
                  </SelectField>
                </div>

                {newCategory !== null && (
                  <TextField
                    ref={newCategoryRef}
                    label="New category name"
                    name="category"
                    required
                    maxLength={CATEGORY_MAX}
                    autoComplete="off"
                    placeholder="Coffee, Gifts, Pets…"
                    hint="Saved for everyone in this group when you save the expense."
                    value={newCategory}
                    onChange={(event) => setNewCategory(event.target.value)}
                    error={errors?.category}
                  />
                )}

                {showNotes ? (
                  <TextAreaField
                    ref={notesRef}
                    label="Note"
                    optional
                    name="notes"
                    rows={1}
                    maxRows={6}
                    maxLength={EXPENSE_NOTES_MAX}
                    placeholder="e.g. Paid with the group card"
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
                      onClick={openNotes}
                    >
                      <NotebookPen aria-hidden="true" />
                      Add a note
                    </Button>
                  </div>
                )}

                {rateField && <div className="border-t border-border-subtle pt-4">{rateField}</div>}
              </div>
            </Card>

            <Card
              title="Who paid and who's in"
              titleId="expense-split"
              icon={Users}
              className="xl:col-span-2 xl:col-start-1 xl:row-start-2"
            >
              {/* Choices left, the table right, and the split message under both, so the columns end together. */}
              <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] xl:gap-x-0">
                <div className="flex min-w-0 flex-col gap-5 xl:pr-6">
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

                  {/*
                    The count shares the legend's line, and "Select everyone" floats to its right.
                    A legend can't sit in a flex row, so both float; min-h matches the button, so
                    the line doesn't jump when the button appears. The count is part of the group's
                    name ("Split between, 3 of 4 selected") and is announced as it changes.
                  */}
                  <fieldset className="flow-root">
                    <legend className="float-left mb-1 flex min-h-8 items-center gap-1.5 text-sm font-medium pointer-coarse:min-h-11">
                      Split between
                      <span aria-hidden="true" className="text-text-secondary">
                        ·
                      </span>
                      <span aria-live="polite" className="figures font-normal text-text-secondary">
                        {includedIds.length} of {members.length} selected
                      </span>
                    </legend>
                    {includedIds.length < members.length && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="float-right -mr-3"
                        onClick={() => setIncluded(members.map((m) => m.id))}
                      >
                        Select everyone
                      </Button>
                    )}
                    <div className="clear-both flex flex-wrap gap-2">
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
                </div>

                <div className="min-w-0 xl:self-stretch xl:border-l xl:border-border-subtle xl:pl-6">
                  <SplitTable
                    splitType={splitType}
                    members={members.filter((member) => included.includes(member.id))}
                    currency={currency}
                    values={values}
                    preview={preview}
                    onValueChange={setValue}
                    valueErrors={valueErrors}
                  />
                </div>

                <SplitStatus
                  className="xl:col-span-2"
                  preview={preview}
                  splitType={splitType}
                  amountMinor={amountMinor}
                  currency={currency}
                  count={includedIds.length}
                  showAsError={showSplitError}
                />
              </div>
            </Card>

            <ExpenseSummary
              className="xl:col-start-2 xl:row-start-1 xl:self-stretch"
              payer={payer}
              amountMinor={amountMinor}
              currency={currency}
              groupCurrency={groupCurrency}
              convertedMinor={convertedMinor}
              splitType={splitType}
              count={includedIds.length}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 border-t border-border-subtle pt-6">
            <Button type="submit" disabled={pending} aria-disabled={pending}>
              {pending ? "Saving…" : expenseId ? "Save changes" : "Add expense"}
            </Button>
            <GuardedLink href={groupHref} className={buttonStyles({ variant: "secondary" })}>
              Cancel
            </GuardedLink>
          </div>
        </div>
      )}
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

const VALUE_HEADERS: Record<ValueSplitType, string> = {
  exact: "Amount",
  percentage: "Percent",
  shares: "Shares",
};

/**
 * One row per person in the split: their input (unless equal) and their share,
 * with the total underneath. For exact amounts the input is the share.
 */
function SplitTable({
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
  const shares = preview.ok ? new Map(preview.splits.map((split) => [split.memberId, split.amount])) : null;
  const total = preview.ok ? preview.splits.reduce((sum, split) => sum + split.amount, 0) : null;
  // The typed values add up too ("115%", "4"), so a mismatch shows right under the column.
  const valueTotal =
    splitType === "equal"
      ? null
      : sumSplitValues(
          splitType,
          values,
          members.map((member) => member.id),
          currency,
        );
  const hasInput = splitType !== "equal";
  const hasShare = splitType !== "exact";
  const columns = 1 + Number(hasInput) + Number(hasShare);
  const cell = "px-2 py-2 sm:px-3";

  return (
    <div className="overflow-hidden rounded-md border border-border-subtle">
      <table className="w-full text-sm">
        <caption className="sr-only">Each person&apos;s share</caption>
        <thead className="bg-bg-secondary text-xs text-text-secondary">
          <tr>
            <th scope="col" className={cn(cell, "text-left font-medium")}>
              Participant
            </th>
            {hasInput && (
              <th scope="col" className={cn(cell, "text-right font-medium")}>
                {VALUE_HEADERS[splitType]}
                {splitType === "exact" && (
                  <>
                    {" "}
                    (<CurrencyCode code={currency} />)
                  </>
                )}
              </th>
            )}
            {hasShare && (
              <th scope="col" className={cn(cell, "text-right font-medium whitespace-nowrap")}>
                Share (<CurrencyCode code={currency} />)
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-border-subtle">
          {members.length === 0 && (
            <tr>
              <td colSpan={columns} className={cn(cell, "py-4 text-text-secondary")}>
                No one is in the split yet.
              </td>
            </tr>
          )}
          {members.map((member) => {
            const name = member.isYou ? "you" : member.name;
            const error = valueErrors?.[member.id];
            const share = shares?.get(member.id);
            return (
              <tr key={member.id}>
                {/* w-full + max-w-0 lets a long name truncate instead of widening the table. */}
                <td className={cn(cell, "w-full max-w-0")}>
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={member.name} color={member.avatarColor} size="sm" />
                    <span className="truncate">{member.isYou ? "You" : member.name}</span>
                  </span>
                </td>
                {hasInput && (
                  <td className={cn(cell, "text-right")}>
                    <ValueInput
                      type={splitType}
                      currency={currency}
                      label={VALUE_LABELS[splitType](name)}
                      name={`value:${member.id}`}
                      value={values[member.id] ?? ""}
                      onChange={(value) => onValueChange(member.id, value)}
                      error={error}
                    />
                    {error && (
                      <p id={`value-${member.id}-error`} className="mt-1 text-left text-xs text-error sm:text-right">
                        {error}
                      </p>
                    )}
                  </td>
                )}
                {hasShare && (
                  <td className={cn(cell, "text-right whitespace-nowrap")}>
                    {share !== undefined ? (
                      <Amount minor={share} currency={currency} className="font-semibold" />
                    ) : (
                      <NotYet />
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
        {members.length > 0 && (
          <tfoot className="border-t border-border bg-bg-secondary">
            <tr>
              <th scope="row" className={cn(cell, "py-2.5 text-left font-semibold")}>
                Total
              </th>
              {hasInput && (
                <td className={cn(cell, "py-2.5 text-right whitespace-nowrap")}>
                  {/* Laid out like ValueInput, so the total lines up under the typed numbers and % under %. */}
                  <span className="inline-flex items-center gap-1.5">
                    <span className="pr-[calc(0.5rem+1px)]">
                      {valueTotal === null ? (
                        <NotYet />
                      ) : splitType === "exact" ? (
                        <Amount minor={valueTotal} currency={currency} className="font-bold" />
                      ) : (
                        <span className="figures font-bold">{formatWeight(valueTotal)}</span>
                      )}
                    </span>
                    {splitType !== "shares" && (
                      <span className={cn("figures text-left text-xs text-text-secondary", splitType === "exact" ? "w-8" : "w-3")}>
                        {splitType === "percentage" && valueTotal !== null ? "%" : ""}
                      </span>
                    )}
                  </span>
                </td>
              )}
              {hasShare && (
                <td className={cn(cell, "py-2.5 text-right whitespace-nowrap")}>
                  {total !== null ? <Amount minor={total} currency={currency} className="font-bold" /> : <NotYet />}
                </td>
              )}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}

const SPLIT_NAMES: Record<SplitType, string> = {
  equal: "Equal split",
  exact: "Exact amounts",
  percentage: "By percent",
  shares: "By shares",
};

/**
 * Beside the details on wide screens, last before Save on narrow ones: the
 * total, how it's split and between how many, and a sentence reading back
 * what Save will record ("You paid $24.50, split equally between 4 people."),
 * so a wrong payer or a slipped digit is easy to catch. No controls, so it
 * never changes the keyboard order.
 */
function ExpenseSummary({
  payer,
  amountMinor,
  currency,
  groupCurrency,
  convertedMinor,
  splitType,
  count,
  className,
}: {
  payer?: ExpenseFormMember;
  amountMinor: number | null;
  currency: string;
  groupCurrency: string;
  /** The amount in the group currency, or null while there's no rate. */
  convertedMinor: number | null;
  splitType: SplitType;
  count: number;
  className?: string;
}) {
  return (
    // Beside the details on wide screens it matches their height; the total panel takes up the
    // difference (an open note, a rate field), so there's never an empty block at the bottom.
    <Card
      title="Expense summary"
      titleId="expense-summary"
      icon={ChartColumn}
      className={cn("xl:flex xl:flex-col", className)}
      bodyClassName="xl:flex xl:flex-1 xl:flex-col"
    >
      <div className="flex flex-col gap-4 xl:flex-1">
        <dl className="flex flex-wrap gap-3">
          <StatTile icon={Layers} label="Split type">
            {SPLIT_NAMES[splitType]}
          </StatTile>
          <StatTile icon={Users} label="Participants">
            <span className="figures">{count}</span>
          </StatTile>
          <StatTile icon={Wallet} label="Paid by">
            {payer ? (payer.isYou ? "You" : payer.name) : "No one yet"}
          </StatTile>
        </dl>

        {/*
          A flat accent tint, not the reference's gradient: the brand keeps one accent and no decorative
          gradients. The total sits in the middle of whatever height the panel gets, and the read-back
          sentence closes it.
        */}
        <div className="flex flex-col rounded-md border border-border-subtle bg-accent-subtle px-4 py-3 xl:flex-1">
          <div className="flex flex-col justify-center pb-3 xl:flex-1">
            <p className="text-sm text-text-secondary">Total amount</p>
            <p className="mt-1 text-3xl font-bold">
              {amountMinor !== null ? (
                <Amount minor={amountMinor} currency={currency} />
              ) : (
                <>
                  <span aria-hidden="true" className="figures text-text-secondary">
                    {currencySymbol(currency)}
                    {currency === "JPY" ? "0" : "0.00"}
                  </span>
                  <span className="sr-only">No amount yet</span>
                </>
              )}
            </p>
            {currency !== groupCurrency && amountMinor !== null && (
              <p className="mt-1 text-sm text-text-secondary">
                {convertedMinor !== null ? (
                  <>
                    <Amount minor={convertedMinor} currency={groupCurrency} /> in the group&apos;s{" "}
                    <CurrencyCode code={groupCurrency} />
                  </>
                ) : (
                  <>
                    Add a rate to see it in <CurrencyCode code={groupCurrency} />
                  </>
                )}
              </p>
            )}
          </div>

          <p className="flex items-start gap-2.5 border-t border-accent/25 pt-3 text-sm">
            <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-accent" />
            <ReadBack payer={payer} amountMinor={amountMinor} currency={currency} splitType={splitType} count={count} />
          </p>
        </div>
      </div>
    </Card>
  );
}
