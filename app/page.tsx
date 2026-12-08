import Link from "next/link";
import { Brand } from "@/components/shell/brand";
import { GuestButton } from "@/components/auth/guest-button";
import { buttonStyles } from "@/components/ui/button";

// Placeholder until the landing page is built in Phase 9.
export default function Home() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-page items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Brand />
        <Link href="/sign-in" className={buttonStyles({ variant: "ghost" })}>
          Sign in
        </Link>
      </header>
      <main id="main" tabIndex={-1} className="flex flex-1 items-center focus:outline-none">
        <div className="mx-auto w-full max-w-page px-4 py-16 sm:px-6 lg:px-8">
          <h1 className="max-w-2xl text-3xl font-extrabold tracking-tight">
            Split expenses. Settle up. Stay friends.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-text-secondary">
            Log who paid for what, split it any way you like, in any currency, and see exactly who owes whom.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <GuestButton />
            <Link href="/sign-up" className={buttonStyles({ variant: "secondary" })}>
              Create an account
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
