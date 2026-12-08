import "server-only";
import { cache } from "react";
import type { Group, Member } from "@/lib/domain/types";
import { createClient, type SupabaseServerClient } from "@/lib/supabase/server";
import { requireUser } from "./auth";
import { buildImportPayload, toDomainGroup, toDomainMember, type GroupRow } from "./mappers";

/**
 * Group reads and writes for the signed-in user. Row Level Security decides
 * what each query can see; these functions only shape the results.
 */

export type GroupSummary = {
  id: string;
  name: string;
  description: string;
  currency: string;
  members: Member[];
  expenseCount: number;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * The user's groups, newest first, with members and expense counts. One query,
 * shared by the sidebar and the page in the same request.
 */
export const listGroups = cache(async (): Promise<GroupSummary[]> => {
  await requireUser("/groups");
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("groups")
    .select(
      "id, name, description, currency, created_at, members:group_members(id, user_id, name, email, avatar_color, position), expenses(count)",
    )
    .order("created_at", { ascending: false })
    .order("position", { referencedTable: "group_members" });
  if (error) throw new Error(`Couldn't load groups: ${error.message}`);

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    currency: row.currency,
    members: row.members.map(toDomainMember),
    expenseCount: row.expenses[0]?.count ?? 0,
  }));
});

/**
 * A whole group (members, expenses with splits, settlements), or null if
 * missing or not visible. Shared by the page and its metadata per request.
 */
export const getGroup = cache(async (id: string): Promise<Group | null> => {
  if (!UUID.test(id)) return null;
  await requireUser(`/groups/${id}`);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("groups")
    .select(
      `id, name, description, currency, created_at,
      members:group_members(id, user_id, name, email, avatar_color, position),
      expenses(id, description, amount, currency, exchange_rate, exchange_rate_overridden, paid_by, split_type,
        spent_at, category, notes, recurring, splits:expense_splits(member_id, amount, shares, percentage)),
      settlements(id, from_member, to_member, amount, currency, exchange_rate, settled_at)`,
    )
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(`Couldn't load the group: ${error.message}`);

  return data ? toDomainGroup(data satisfies GroupRow) : null;
});

/**
 * Copies groups (the sample groups, for the demo) into the user's account in
 * one transaction. The user becomes the first member of each group.
 */
export async function importGroups(supabase: SupabaseServerClient, userId: string, groups: Group[]): Promise<string[]> {
  const payload = buildImportPayload(groups, { userId });
  const { data, error } = await supabase.rpc("import_groups", { payload });
  if (error) throw new Error(`Couldn't add the example groups: ${error.message}`);
  return data;
}
