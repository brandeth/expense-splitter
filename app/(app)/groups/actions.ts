"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireLiveUser } from "@/lib/data/auth";
import { createGroup, importGroups } from "@/lib/data/groups";
import { noteGuestChange } from "@/lib/data/guest";
import {
  hasErrors,
  MAX_MEMBERS,
  nextAvatarColor,
  validateGroupDetails,
  validateMember,
  type GroupDetails,
  type GroupDetailsErrors,
  type MemberErrors,
  type MemberInput,
} from "@/lib/domain/group-input";
import { getSampleGroups } from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/server";

/** Copies the five sample groups into the signed-in user's account. */
export async function addExampleGroups(): Promise<void> {
  const user = await requireLiveUser("/groups");
  const supabase = await createClient();
  await importGroups(supabase, user.id, getSampleGroups());
  revalidatePath("/groups", "layout");
}

export type CreateGroupState = {
  error?: string;
  fieldErrors?: GroupDetailsErrors & {
    yourName?: string;
    /** Keyed by the row's position in the "Other members" list. */
    members?: Record<number, MemberErrors>;
  };
  values?: GroupDetails & { yourName: string };
};

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/**
 * Creates a group with you as its first member, then opens it. Member rows
 * left completely empty are ignored; everything else is validated, including
 * duplicate names, which would make splits ambiguous.
 */
export async function createGroupAction(_prev: CreateGroupState, formData: FormData): Promise<CreateGroupState> {
  const user = await requireLiveUser("/groups/new");

  const details: GroupDetails = {
    name: text(formData, "name"),
    description: text(formData, "description"),
    currency: text(formData, "currency"),
  };
  const yourName = text(formData, "yourName");
  const values = { ...details, yourName };

  const names = formData.getAll("memberName").map(String);
  const emails = formData.getAll("memberEmail").map(String);
  const rows: Array<{ index: number; input: MemberInput }> = names
    .map((name, index) => ({ index, input: { name, email: emails[index] ?? "" } }))
    .filter(({ input }) => input.name.trim() || input.email.trim());

  const fieldErrors: NonNullable<CreateGroupState["fieldErrors"]> = validateGroupDetails(details);
  const yourErrors = validateMember({ name: yourName, email: "" });
  if (yourErrors.name) fieldErrors.yourName = yourErrors.name;

  const seen = [yourName];
  const memberErrors: Record<number, MemberErrors> = {};
  for (const { index, input } of rows) {
    const errors = validateMember(input, seen);
    if (hasErrors(errors)) memberErrors[index] = errors;
    seen.push(input.name);
  }
  if (hasErrors(memberErrors)) fieldErrors.members = memberErrors;

  if (rows.length + 1 > MAX_MEMBERS) {
    return { values, fieldErrors, error: `A group can have up to ${MAX_MEMBERS} members.` };
  }
  if (hasErrors(fieldErrors)) {
    return { values, fieldErrors, error: "Check the highlighted fields." };
  }

  const colors: string[] = [];
  const members = [
    { name: yourName.trim(), email: user.email },
    ...rows.map(({ input }) => ({ name: input.name.trim(), email: input.email.trim() || null })),
  ].map((member) => {
    const avatarColor = nextAvatarColor(colors);
    colors.push(avatarColor);
    return { ...member, avatarColor };
  });

  const result = await createGroup({
    name: details.name.trim(),
    description: details.description.trim(),
    currency: details.currency,
    members,
  });
  if (!result.ok) return { values, error: result.message };

  await noteGuestChange(user);
  revalidatePath("/groups", "layout");
  redirect(`/groups/${result.value}`);
}
