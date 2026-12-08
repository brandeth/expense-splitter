"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TextField } from "@/components/ui/field";
import { useToast } from "@/components/ui/toast";

export function InteractiveDemos() {
  const [open, setOpen] = useState<null | "center" | "sheet">(null);
  const toast = useToast();

  return (
    <div className="flex flex-wrap gap-3">
      <Button variant="secondary" onClick={() => setOpen("center")}>
        Open dialog
      </Button>
      <Button variant="secondary" onClick={() => setOpen("sheet")}>
        Open sheet
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ tone: "success", title: "Settlement recorded", description: "You paid Alex $45.00." })}
      >
        Success toast
      </Button>
      <Button
        variant="secondary"
        onClick={() => toast({ tone: "error", title: "Couldn't save the expense", description: "Check your connection and try again." })}
      >
        Error toast
      </Button>

      <Dialog
        open={open !== null}
        onClose={() => setOpen(null)}
        variant={open ?? "center"}
        title="Record a payment"
        description="Jordan Park pays you back."
      >
        <TextField label="Amount" defaultValue="216.47" inputMode="decimal" />
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setOpen(null)}>
            Cancel
          </Button>
          <Button onClick={() => setOpen(null)}>Record payment</Button>
        </div>
      </Dialog>
    </div>
  );
}
