"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export const navLinkStyles =
  "group flex min-h-9 items-center gap-3 rounded-md px-3 py-2 text-sm text-text-secondary transition-colors " +
  "hover:bg-bg-tertiary hover:text-text-primary pointer-coarse:min-h-11";

export const navLinkActiveStyles =
  "relative bg-accent-subtle font-semibold text-text-primary hover:bg-accent-subtle " +
  "before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-accent";

/** A nav link that marks itself as the current page (aria-current). */
export function NavLink({
  href,
  exact = false,
  className,
  children,
}: {
  href: string;
  /** Match only this exact path, not its children. */
  exact?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(navLinkStyles, active && navLinkActiveStyles, className)}
    >
      {children}
    </Link>
  );
}
