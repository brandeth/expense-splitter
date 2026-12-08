"use client";

import { useFormStatus } from "react-dom";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addExampleGroups } from "./actions";

export function AddExampleGroupsButton() {
  return (
    <form action={addExampleGroups} className="mt-6">
      <Submit />
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="secondary" disabled={pending}>
      <Sparkles aria-hidden="true" />
      {pending ? "Adding example groups…" : "Add example groups"}
    </Button>
  );
}
