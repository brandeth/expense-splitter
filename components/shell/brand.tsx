import Link from "next/link";
import { Divide } from "lucide-react";
import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex size-8 items-center justify-center rounded-md bg-accent text-bg-primary", className)}
    >
      <Divide className="size-5" strokeWidth={2.25} />
    </span>
  );
}

/** Logo and product name, linking home. */
export function Brand({ href = "/", className }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={cn("flex items-center gap-2.5 rounded-md text-base font-bold pointer-coarse:min-h-11", className)}>
      <LogoMark />
      Expense Splitter
    </Link>
  );
}
