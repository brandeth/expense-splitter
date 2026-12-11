"use client";

import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { recordPaymentAction, type RecordPaymentState } from "@/app/(app)/groups/[groupId]/settlements/actions";
import { AmountField } from "@/components/expenses/amount-field";
import { ExchangeRateField } from "@/components/expenses/exchange-rate-field";
import { FormError } from "@/components/groups/form-error";
import { Amount } from "@/components/ui/amount";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SelectField, TextField } from "@/components/ui/field";
import { useOnDone } from "@/components/ui/use-on-done";
import { SETTLED_THRESHOLD_MINOR } from "@/lib/domain/balances";
import { dayAfter, minorToInput } from "@/lib/domain/expense-input";
import { maxPayment, payersOf, paymentEffect, recipientsOf } from "@/lib/domain/settlement-input";
import type { Group, Member } from "@/lib/domain/types";
import { formatMoney } from "@/lib/money/format";
import type { RatesState } from "@/lib/money/rates";
import { convertMinor, parseAmount } from "@/lib/money/units";
import { resilient } from "@/lib/action-failure";

/** Recording from a suggestion fixes who pays whom; without one, both are picked. */
export type PaymentStart = { from: string; to: string; debt: number } | null;

function defaultPair(group: Group, userId: string): { from: string; to: string } {
  const payers = payersOf(group);
  const recipients = recipientsOf(group);
  const yours = (members: Member[]) => members.find((member) => member.userId === userId) ?? members[0];
  return { from: yours(payers)?.id ?? "", to: yours(recipients)?.id ?? "" };
}

/**
 * The record-payment form, inside the settle-up dialog. Prefilled with the
 * full debt, so confirming is one tap; changing the amount makes it a partial
 * payment and says what's left. Before confirming it shows what the payment
 * does to both people's balances.
 */
export function RecordPaymentForm({
  group,
  userId,
  start,
  rates,
  now,
  today,
  onCancel,
  onDone,
}: {
  group: Group;
  userId: string;
  start: PaymentStart;
  rates: RatesState;
  now: number;
  /** YYYY-MM-DD. */
  today: string;
  onCancel: () => void;
  onDone: (state: RecordPaymentState) => void;
}) {
  const [state, formAction, pending] = useActionState(resilient(recordPaymentAction.bind(null, group.id)), {});
  const [pair, setPair] = useState(() => start ?? defaultPair(group, userId));
  const [currency, setCurrency] = useState(group.currency);
  const [amount, setAmount] = useState(() => {
    const max = maxPayment(group, pair.from, pair.to) ?? 0;
    return minorToInput(start ? Math.min(start.debt, max) : max, group.currency);
  });
  const [date, setDate] = useState(today);
  const [rate, setRate] = useState<number | null>(1);

  useOnDone(state.done, () => onDone(state));

  // After a failed save, focus the first field with a problem.
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!state.fieldErrors) return;
    formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  const member = (id: string) => group.members.find((m) => m.id === id);
  const nameOf = (m: Member | undefined) => (!m ? "" : m.userId === userId ? "You" : m.name);
  const from = member(pair.from);
  const to = member(pair.to);

  const max = maxPayment(group, pair.from, pair.to);
  const debt = max === null ? null : start ? Math.min(start.debt, max) : max;
  const parsed = parseAmount(amount, currency);
  const converted = parsed.ok && rate !== null ? convertMinor(parsed.minor, currency, rate, group.currency) : null;
  const tooMuch = converted !== null && max !== null && converted > max + SETTLED_THRESHOLD_MINOR;
  const effect = paymentEffect(group, pair.from, pair.to, converted !== null && !tooMuch ? converted : 0);
  const errors = state.fieldErrors;

  function changePair(next: { from: string; to: string }) {
    setPair(next);
    setCurrency(group.currency);
    setAmount(minorToInput(maxPayment(group, next.from, next.to) ?? 0, group.currency));
  }

  return (
    <form
      ref={formRef}
      noValidate
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        startTransition(() => formAction(formData));
      }}
    >
      <input type="hidden" name="from" value={pair.from} />
      <input type="hidden" name="to" value={pair.to} />
      {start && <input type="hidden" name="debt" value={start.debt} />}

      <FormError message={state.error} />

      {start ? (
        <p className="flex flex-wrap items-center gap-2 font-medium">
          {from && <Avatar name={from.name} color={from.avatarColor} size="sm" />}
          {nameOf(from)}
          <ArrowRight aria-hidden="true" className="size-4 text-text-tertiary" />
          <span className="sr-only">{from?.userId === userId ? "pay" : "pays"}</span>
          {to && <Avatar name={to.name} color={to.avatarColor} size="sm" />}
          {nameOf(to)}
        </p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Who paid"
            value={pair.from}
            onChange={(event) => changePair({ ...pair, from: event.target.value })}
            error={errors?.who}
          >
            {payersOf(group).map((m) => (
              <option key={m.id} value={m.id}>
                {nameOf(m)}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Who they paid"
            value={pair.to}
            onChange={(event) => changePair({ ...pair, to: event.target.value })}
          >
            {recipientsOf(group).map((m) => (
              <option key={m.id} value={m.id}>
                {nameOf(m)}
              </option>
            ))}
          </SelectField>
        </div>
      )}

      <div>
        <AmountField
          amount={amount}
          onAmountChange={setAmount}
          currency={currency}
          onCurrencyChange={setCurrency}
          autoFocus="dialog"
          amountError={errors?.amount}
          currencyError={errors?.currency}
        />
        <p aria-live="polite" className="mt-1.5 min-h-5 text-sm">
          {converted === null || max === null || debt === null ? null : tooMuch ? (
            <span className="text-error">
              That&apos;s more than needed. Up to <Amount minor={max} currency={group.currency} />.
            </span>
          ) : debt - converted > SETTLED_THRESHOLD_MINOR ? (
            <span className="text-text-secondary">
              Leaves <Amount minor={debt - converted} currency={group.currency} className="text-text-primary" /> still
              owed
            </span>
          ) : (
            <span className="text-text-secondary">Pays it off in full</span>
          )}
        </p>
      </div>

      <ExchangeRateField
        key={currency}
        from={currency}
        to={group.currency}
        amountMinor={parsed.ok ? parsed.minor : null}
        rates={rates}
        now={now}
        error={errors?.exchangeRate}
        onRateChange={setRate}
      />

      <TextField
        label="Date"
        name="date"
        type="date"
        required
        max={dayAfter(today)}
        value={date}
        onChange={(event) => setDate(event.target.value)}
        error={errors?.date}
      />

      {from && to && max !== null && (
        <div className="rounded-md border border-border-subtle px-3 py-2.5">
          <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">Balances after this payment</p>
          <dl className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 text-sm">
            {[
              { m: from, ...effect.from },
              { m: to, ...effect.to },
            ].map(({ m, before, after }) => (
              <div key={m.id} className="contents">
                <dt className="truncate">{nameOf(m)}</dt>
                <dd className="flex items-center justify-end gap-2">
                  <Amount minor={before} currency={group.currency} variant="balance" />
                  <ArrowRight aria-hidden="true" className="size-3.5 text-text-tertiary" />
                  <span className="sr-only">then</span>
                  <Amount minor={after} currency={group.currency} variant="balance" className="font-semibold" />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-2 pt-1">
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending || max === null} aria-disabled={pending || max === null}>
          {pending
            ? "Recording…"
            : parsed.ok && !tooMuch
              ? `Record ${formatMoney(parsed.minor, currency)}`
              : "Record payment"}
        </Button>
      </div>
    </form>
  );
}
