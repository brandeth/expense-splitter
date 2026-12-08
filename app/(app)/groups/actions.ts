"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/data/auth";
import { importGroups } from "@/lib/data/groups";
import { getSampleGroups } from "@/lib/sample-data";
import { createClient } from "@/lib/supabase/server";

/** Copies the five sample groups into the signed-in user's account. */
export async function addExampleGroups(): Promise<void> {
  const user = await requireUser("/groups");
  const supabase = await createClient();
  await importGroups(supabase, user.id, getSampleGroups());
  revalidatePath("/groups", "layout");
}
