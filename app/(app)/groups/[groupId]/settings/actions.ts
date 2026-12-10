"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireLiveUser } from "@/lib/data/auth";
import { addCategory, deleteCategory, renameCategory } from "@/lib/data/categories";
import { addMember, deleteGroup, getGroup, removeMember, updateGroupDetails } from "@/lib/data/groups";
import { computeBalances, isSettled } from "@/lib/domain/balances";
import { validateCategoryName } from "@/lib/domain/categories";
import { activeMembers } from "@/lib/domain/dashboard";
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

/** `done` changes on every success, so the form can show a toast and reset. */
export type DetailsState = {
  error?: string;
  fieldErrors?: GroupDetailsErrors;
  values?: GroupDetails;
  done?: number;
};
export type MemberState = { error?: string; fieldErrors?: MemberErrors; values?: MemberInput; done?: number };
export type ActionState = { error?: string; done?: number };
/** `name` is the saved name, for the confirmation. */
export type CategoryState = { error?: string; done?: number; name?: string };

const GONE = "This group no longer exists, or you no longer have access to it.";

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function refresh(groupId: string) {
  revalidatePath("/groups", "layout");
  revalidatePath(`/groups/${groupId}`, "layout");
}

export async function updateDetailsAction(groupId: string, _prev: DetailsState, formData: FormData): Promise<DetailsState> {
  await requireLiveUser();
  const group = await getGroup(groupId);
  if (!group) return { error: GONE };

  const values: GroupDetails = {
    name: text(formData, "name"),
    description: text(formData, "description"),
    // A locked currency is shown disabled, so it isn't posted.
    currency: text(formData, "currency") || group.currency,
  };
  const fieldErrors = validateGroupDetails(values);
  const locked = group.expenses.length > 0 || group.settlements.length > 0;
  if (locked && values.currency !== group.currency) {
    fieldErrors.currency = "The currency can't change once the group has expenses or payments.";
  }
  if (hasErrors(fieldErrors)) return { values, fieldErrors, error: "Check the highlighted fields." };

  const result = await updateGroupDetails(groupId, {
    name: values.name.trim(),
    description: values.description.trim(),
    currency: values.currency,
  });
  if (!result.ok) return { values, error: result.message };
  refresh(groupId);
  return { done: Date.now() };
}

export async function addMemberAction(groupId: string, _prev: MemberState, formData: FormData): Promise<MemberState> {
  await requireLiveUser();
  const group = await getGroup(groupId);
  if (!group) return { error: GONE };

  const values: MemberInput = { name: text(formData, "name"), email: text(formData, "email") };
  const members = activeMembers(group);
  if (members.length >= MAX_MEMBERS) return { values, error: `A group can have up to ${MAX_MEMBERS} members.` };

  const fieldErrors = validateMember(
    values,
    members.map((member) => member.name),
  );
  if (hasErrors(fieldErrors)) return { values, fieldErrors };

  const result = await addMember(group, {
    name: values.name.trim(),
    email: values.email.trim() || null,
    // Removed members keep their color in history, so count them too.
    avatarColor: nextAvatarColor(group.members.map((member) => member.avatarColor)),
  });
  if (!result.ok) return { values, error: result.message };
  refresh(groupId);
  return { done: Date.now() };
}

/**
 * Removes a member who is square with the group. Their past expenses and
 * splits stay, under their name, so history and balances don't change.
 */
export async function removeMemberAction(groupId: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await requireLiveUser();
  const group = await getGroup(groupId);
  if (!group) return { error: GONE };

  const member = activeMembers(group).find((m) => m.id === text(formData, "memberId"));
  if (!member) return { error: "That member has already left the group." };
  if (member.userId === user.id) return { error: "You can't remove yourself from a group." };
  if (member.userId) return { error: `${member.name} has an account linked to this group, so they can't be removed here.` };
  if (!isSettled(computeBalances(group).get(member.id) ?? 0)) {
    return { error: `${member.name} still owes or is owed money. Settle up first.` };
  }

  const result = await removeMember(groupId, member.id);
  if (!result.ok) return { error: result.message };
  refresh(groupId);
  return { done: Date.now() };
}

/** Deletes the group and everything in it, once nobody owes anything. Creator only (RLS enforces it too). */
export async function deleteGroupAction(groupId: string): Promise<ActionState> {
  const user = await requireLiveUser();
  const group = await getGroup(groupId);
  if (!group) return { error: GONE };
  if (group.createdBy !== user.id) return { error: "Only the person who created this group can delete it." };
  if (![...computeBalances(group).values()].every(isSettled)) {
    return { error: "Settle every balance before deleting the group, so nobody loses track of a debt." };
  }

  const result = await deleteGroup(groupId);
  if (!result.ok) return { error: result.message };
  revalidatePath("/groups", "layout");
  redirect("/groups");
}

/** Adds a custom category to the group. */
export async function addCategoryAction(groupId: string, _prev: CategoryState, formData: FormData): Promise<CategoryState> {
  await requireLiveUser();
  const group = await getGroup(groupId);
  if (!group) return { error: GONE };

  const check = validateCategoryName(group, text(formData, "name"));
  if (!check.ok) return { error: check.message };
  const result = await addCategory(groupId, check.name);
  if (!result.ok) return { error: result.message };
  refresh(groupId);
  return { done: Date.now(), name: check.name };
}

/** Renames a custom category; its expenses follow. */
export async function renameCategoryAction(
  groupId: string,
  categoryId: string,
  _prev: CategoryState,
  formData: FormData,
): Promise<CategoryState> {
  await requireLiveUser();
  const group = await getGroup(groupId);
  if (!group) return { error: GONE };
  const category = group.categories?.find((c) => c.id === categoryId);
  if (!category) return { error: "This category was already deleted." };

  const check = validateCategoryName(group, text(formData, "name"), category.name);
  if (!check.ok) return { error: check.message };
  if (check.name === category.name) return { done: Date.now(), name: check.name };
  const result = await renameCategory(groupId, categoryId, check.name);
  if (!result.ok) return { error: result.message };
  refresh(groupId);
  return { done: Date.now(), name: check.name };
}

/** Deletes a custom category; its expenses move to Other. */
export async function deleteCategoryAction(groupId: string, categoryId: string): Promise<ActionState> {
  await requireLiveUser();
  const result = await deleteCategory(groupId, categoryId);
  if (!result.ok) return { error: result.message };
  refresh(groupId);
  return { done: Date.now() };
}
