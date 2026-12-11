import Link from "next/link";
import { Check, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonStyles, IconButton } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/data/auth";

/** What signing up unlocks, for guests. */
const UNLOCKS = ["These groups and your changes", "Your own groups with real people", "Your data on any device"];

/** Who's signed in, with sign-out. Guests get a gentle nudge to make an account. */
export async function UserMenu({ id }: { id: string }) {
  const current = await getCurrentUser();
  if (!current) return null;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{current.isGuest ? "Guest" : current.displayName}</p>
          {current.email && <p className="truncate text-xs text-text-secondary">{current.email}</p>}
        </div>
        {current.isGuest && <Badge tone="accent">Demo</Badge>}
        <form action={signOut}>
          <IconButton type="submit" label={current.isGuest ? "Leave the demo" : "Sign out"}>
            <LogOut aria-hidden="true" />
          </IconButton>
        </form>
      </div>
      {current.isGuest && (
        <section aria-labelledby={`${id}-keep`} className="rounded-md border border-border bg-surface p-3">
          <h2 id={`${id}-keep`} className="text-sm font-semibold">
            Keep what you try
          </h2>
          <p className="mt-0.5 text-xs text-text-secondary">The demo resets after a day. An account keeps:</p>
          <ul className="mt-2 space-y-1 text-xs">
            {UNLOCKS.map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <Check aria-hidden="true" className="mt-px size-3.5 shrink-0 text-accent" />
                {item}
              </li>
            ))}
          </ul>
          <Link href="/sign-up" className={buttonStyles({ size: "sm", className: "mt-3 w-full" })}>
            Create an account
          </Link>
        </section>
      )}
    </div>
  );
}
