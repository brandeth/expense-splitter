import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "./auth";
import type { WriteResult } from "./groups";
import { limitMessage } from "./limits";

/**
 * Settlement writes. A payment is one row, so it's a plain insert; Row Level
 * Security decides who can write, and callers check the debt first with
 * parseSettlementForm.
 */

export async function createSettlement(
  groupId: string,
  input: { from: string; to: string; amount: number; currency: string; exchangeRate: number; settledAt: string },
): Promise<WriteResult<string>> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("settlements")
    .insert({
      group_id: groupId,
      from_member: input.from,
      to_member: input.to,
      amount: input.amount,
      currency: input.currency,
      exchange_rate: input.exchangeRate,
      settled_at: input.settledAt,
    })
    .select("id")
    .single();
  if (error) {
    const limit = limitMessage(error);
    if (limit) return { ok: false, message: limit };
    console.error("create settlement failed", error.code, error.message);
    return { ok: false, message: "Something went wrong recording the payment. Nothing was saved, so please try again." };
  }
  return { ok: true, value: data.id };
}

export async function deleteSettlement(groupId: string, settlementId: string): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("settlements")
    .delete()
    .eq("group_id", groupId)
    .eq("id", settlementId)
    .select("id");
  if (error) {
    console.error("delete settlement failed", error.code, error.message);
    return { ok: false, message: "Something went wrong deleting the payment. Please try again." };
  }
  if (data.length === 0) return { ok: false, message: "This payment was already deleted." };
  return { ok: true, value: undefined };
}
