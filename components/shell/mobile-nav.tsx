"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { IconButton } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Brand } from "./brand";

/**
 * Top bar for small screens. The menu button opens the sidebar contents in a
 * drawer, which closes when a link inside it is followed. Pages with their own
 * phone header (`data-task-page`) hide it below `md`, in app/globals.css.
 */
export function MobileNav({ brandHref = "/groups", children }: { brandHref?: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  return (
    <header
      data-app-bar
      className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border-subtle bg-bg-secondary/95 px-2 backdrop-blur lg:hidden"
    >
      <IconButton label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}>
        <Menu aria-hidden="true" className="size-5!" />
      </IconButton>
      <Brand href={brandHref} />

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Navigation"
        hideTitle
        variant="drawer"
      >
        <div
          className="-mx-5 -mt-4 -mb-5 h-[calc(100%+2.25rem)]"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("a")) setOpen(false);
          }}
        >
          {children}
        </div>
      </Dialog>
    </header>
  );
}
