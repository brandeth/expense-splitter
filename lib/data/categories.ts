import "server-only";
import { createClient } from "@/lib/supabase/server";
import { requireUser } from "./auth";
import type { WriteResult } from "./groups";
import { limitMessage } from "./limits";

/**
 * A group's custom categories. Callers check names first with
 * validateCategoryName or resolveCategory; the unique index on
 * (group_id, lower(name)) is the backstop.
 */

const CLASH = "There's already a category with that name.";
const GONE = "This category was already deleted.";

/** Adds a custom category. One that already exists counts as added. */
export async function addCategory(groupId: string, name: string): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({ group_id: groupId, name });
  if (error && error.code !== "23505") {
    const limit = limitMessage(error);
    if (limit) return { ok: false, message: limit };
    console.error("add category failed", error.code, error.message);
    return { ok: false, message: "Something went wrong adding the category. Please try again." };
  }
  return { ok: true, value: undefined };
}

/** Renames a custom category and moves its expenses along (rename_category). */
export async function renameCategory(groupId: string, categoryId: string, name: string): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("rename_category", { p_group_id: groupId, p_category_id: categoryId, p_name: name });
  if (error) {
    if (error.code === "23505") return { ok: false, message: CLASH };
    if (error.code === "P0002") return { ok: false, message: GONE };
    console.error("rename category failed", error.code, error.message);
    return { ok: false, message: "Something went wrong renaming the category. Please try again." };
  }
  return { ok: true, value: undefined };
}

/** Deletes a custom category; its expenses move to Other (delete_category). */
export async function deleteCategory(groupId: string, categoryId: string): Promise<WriteResult> {
  await requireUser();
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_category", { p_group_id: groupId, p_category_id: categoryId });
  if (error) {
    if (error.code === "P0002") return { ok: false, message: GONE };
    console.error("delete category failed", error.code, error.message);
    return { ok: false, message: "Something went wrong deleting the category. Please try again." };
  }
  return { ok: true, value: undefined };
}
