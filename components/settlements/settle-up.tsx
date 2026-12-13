"use client";

import { useEffect, useRef, useState } from "react";
import { HandCoins } from "lucide-react";
import type { RecordPaymentState } from "@/app/(app)/groups/[groupId]/settlements/actions";
import { AllSettled, SuggestionList, suggestionSentence } from "@/components/dashboard/balance-cards";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { groupSuggestions } from "@/lib/domain/dashboard";
import { settlementTotals } from "@/lib/domain/settlement-input";
import type { Group } from "@/lib/domain/types";
import { formatMoney } from "@/lib/money/format";
import type { RatesState } from "@/lib/money/rates";
import { RecordPaymentForm, type PaymentStart } from "./record-payment-form";

/**
 * The group page's Settle up card body: the suggested payments, each with
 * "Record" (its accessible name says the payment in full), a way to record any other payment, and the "All settled
 * up!" state, which draws itself in when a payment gets the group there.
 */
export function SettleUp({
  group,
  userId,
  rates,
  now,
  today,
  headingId,
}: {
  group: Group;
  userId: string;
  rates: RatesState;
  now: number;
  /** YYYY-MM-DD. */
  today: string;
  /** The card's heading, where focus goes when the pressed button is gone. */
  headingId: string;
}) {
  const suggestions = groupSuggestions(group, userId);
  const [dialog, setDialog] = useState<{ open: boolean; start: PaymentStart }>({ open: false, start: null });
  const [celebrate, setCelebrate] = useState(false);
  const toast = useToast();

  // The button that opened the dialog may be gone once the payment is saved
  // (the suggestion is paid off). Then focus moves to the card's heading.
  const trigger = useRef<HTMLElement | null>(null);
  const refocus = useRef(false);
  useEffect(() => {
    if (!refocus.current || dialog.open) return;
    refocus.current = false;
    if (trigger.current?.isConnected) {
      trigger.current.focus();
      return;
    }
    const heading = document.getElementById(headingId);
    if (heading) {
      heading.tabIndex = -1;
      heading.focus();
    }
  }, [dialog.open, headingId]);

  function open(start: PaymentStart, button: HTMLElement) {
    trigger.current = button;
    setDialog({ open: true, start });
  }

  function done(state: RecordPaymentState) {
    // The toast is the confirmation, and screen readers announce it.
    toast({ tone: "success", title: state.title ?? "Payment recorded", description: state.message });
    if (state.title === "All settled up!") setCelebrate(true);
    setDialog((current) => ({ ...current, open: false }));
    refocus.current = true;
  }

  return (
    <>
      {suggestions.length > 0 ? (
        <div className="flex flex-col gap-4">
          <SuggestionList
            suggestions={suggestions}
            action={(suggestion) => (
              <Button
                variant={suggestion.role === "others" || suggestion.small ? "ghost" : "secondary"}
                size="sm"
                className="shrink-0"
                aria-label={`Record payment: ${suggestionSentence(suggestion)} ${formatMoney(suggestion.amount, group.currency)}`}
                onClick={(event) =>
                  open({ from: suggestion.from, to: suggestion.to, debt: suggestion.amount }, event.currentTarget)
                }
              >
                Record
              </Button>
            )}
          />
          <div className="border-t border-border-subtle pt-3">
            <Button variant="ghost" size="sm" onClick={(event) => open(null, event.currentTarget)}>
              <HandCoins aria-hidden="true" />
              Record a different payment
            </Button>
          </div>
        </div>
      ) : (
        <AllSettled
          celebrate={celebrate}
          message={
            group.expenses.length === 0
              ? "Nothing to settle until someone adds an expense."
              : `Everyone in ${group.name} is back to zero.`
          }
          payments={{ ...settlementTotals(group), currency: group.currency }}
        />
      )}

      <Dialog
        open={dialog.open}
        onClose={() => setDialog((current) => ({ ...current, open: false }))}
        title="Record a payment"
        description={dialog.start ? undefined : "Money that moved between two people outside the app."}
        variant="sheet"
      >
        {/* Only while open: each opening starts from the suggestion, and a closed form never re-checks against new balances. */}
        {dialog.open && (
          <RecordPaymentForm
            group={group}
            userId={userId}
            start={dialog.start}
            rates={rates}
            now={now}
            today={today}
            onCancel={() => setDialog((current) => ({ ...current, open: false }))}
            onDone={done}
          />
        )}
      </Dialog>
    </>
  );
}
