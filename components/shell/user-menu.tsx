import Link from "next/link";
import { LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/button";
import { signOut } from "@/lib/auth/actions";
import { getCurrentUser } from "@/lib/data/auth";

/** Who's signed in, with sign-out. Guests get a gentle nudge to make an account. */
export async function UserMenu() {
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
        <p className="text-xs text-text-secondary">
          Demo data resets after a day.{" "}
          <Link href="/sign-up" className="font-semibold text-accent underline-offset-4 hover:underline">
            Create an account
          </Link>{" "}
          to keep your own groups.
        </p>
      )}
    </div>
  );
}
