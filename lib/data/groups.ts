import "server-only";
import { cache } from "react";
import type { Group } from "@/lib/domain/types";
import { createClient, type SupabaseServerClient } from "@/lib/supabase/server";
import { requireUser } from "./auth";
import { limitMessage } from "./limits";
import { buildImportPayload, toDomainGroup, type GroupRow } from "./mappers";

/**
 * Group reads and writes for the signed-in user. Row Level Security decides
 * what each query can see; these functions shape the results and turn
 * database errors into messages people can act on.
 */

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isGroupId(id: string): boolean {
  return UUID.test(id);
}

const GROUP_SELECT = `id, name, description, currency, created_at, created_by,
  members:group_members(id, user_id, name, email, avatar_color, position, removed_at),
  expenses(id, description, amount, currency, exchange_rate, exchange_rate_overridden, paid_by, split_type,
    spent_at, category, notes, recurring, splits:expense_splits(member_id, amount, shares, percentage)),
  settlements(id, from_member, to_member, amount, currency, exchange_rate, settled_at),
  categories(id, name)`;

/**
 * All of the user's groups with everything in them, newest first, in one
 * query. The sidebar balances, the home dashboard and a group page all derive
 * from this, so a request makes the query once. Fine at demo scale; a group
 * with hundreds of expenses will want paginated activity and balances
 * computed in SQL (see ROADMAP Phase 10).
 */
export const getGroups = cache(async (): Promise<Group[]> => {
  await requireUser("/groups");
  const supabase = await createClient();

  const { data, error } = await supabase.from("groups").select(GROUP_SELECT).order("created_at", { ascending: false });
  if (error) throw new Error(`Couldn't load groups: ${error.message}`);
  return data.map((row) => toDomainGroup(row satisfies GroupRow));
});

/** One group, or null if it doesn't exist or isn't the user's. */
export const getGroup = cache(async (id: string): Promise<Group | null> => {
  if (!isGroupId(id)) return null;
  const groups = await getGroups();
  return groups.find((group) => group.id === id) ?? null;
});

/** The currency new groups start with: the user's default from their profile. */
export const getDefaultCurrency = cache(async (): Promise<string> => {
  const user = await requireUser();
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("default_currency").eq("id", user.id).maybeSingle();
  return data?.default_currency ?? "USD";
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

// ---------------------------------------------------------------------------
// Writes. Each returns { ok: false, message } for problems the user can fix.
// ---------------------------------------------------------------------------

export type WriteResult<T = void> = { ok: true; value: T } | { ok: false; message: string };

const TRY_AGAIN = "Something went wrong saving that. Please try again.";

export async function createGroup(input: {
  name: string;
  description: string;
  currency: string;
  members: Array<{ name: string; email: string | null; avatarColor: string }>;
}): Promise<WriteResult<string>> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_group", {
    p_name: input.name,
    p_description: input.description,
    p_currency: input.currency,
    p_members: input.members.map((member) => ({
      name: member.name,
      email: member.email,
      avatar_color: member.avatarColor,
    })),
  });
  if (error) {
    const limit = limitMessage(error);
    if (limit) return { ok: false, message: limit };
    console.error("create_group failed", error.code, error.message);
    return { ok: false, message: TRY_AGAIN };
  }
  return { ok: true, value: data };
}

export async function updateGroupDetails(
  groupId: string,
  input: { name: string; description: string; currency: string },
): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("groups")
    .update({ name: input.name, description: input.description, currency: input.currency })
    .eq("id", groupId)
    .select("id");
  if (error?.code === "23514") {
    return { ok: false, message: "The currency can't change once the group has expenses or settlements." };
  }
  if (error || data.length === 0) return { ok: false, message: TRY_AGAIN };
  return { ok: true, value: undefined };
}

export async function addMember(
  group: Group,
  input: { name: string; email: string | null; avatarColor: string },
): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("group_members").insert({
    group_id: group.id,
    name: input.name,
    email: input.email,
    avatar_color: input.avatarColor,
    // Members (removed ones included) are numbered 0..n-1, so the next is n.
    position: group.members.length,
  });
  if (error) {
    const limit = limitMessage(error);
    if (limit) return { ok: false, message: limit };
    console.error("add member failed", error.code, error.message);
    return { ok: false, message: TRY_AGAIN };
  }
  return { ok: true, value: undefined };
}

/** Soft removal: the member stays in history but leaves the group. Callers check the balance first. */
export async function removeMember(groupId: string, memberId: string): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("group_members")
    .update({ removed_at: new Date().toISOString() })
    .eq("group_id", groupId)
    .eq("id", memberId)
    .is("removed_at", null)
    .select("id");
  if (error || data.length === 0) return { ok: false, message: TRY_AGAIN };
  return { ok: true, value: undefined };
}

/** Deletes the group and everything in it. RLS allows it only for the creator. */
export async function deleteGroup(groupId: string): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("groups").delete().eq("id", groupId).select("id");
  if (error || data.length === 0) return { ok: false, message: "Only the person who created this group can delete it." };
  return { ok: true, value: undefined };
}
