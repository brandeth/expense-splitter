import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/auth/auth-forms";
import { GuestButton } from "@/components/auth/guest-button";
import { safeNextPath } from "@/lib/auth/redirect";
import { AuthFooter, AuthHeading, textLink } from "../auth-heading";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage({ searchParams }: PageProps<"/sign-in">) {
  return (
    <>
      <AuthHeading title="Sign in">Welcome back. Your groups are where you left them.</AuthHeading>
      {/* `?next=` is only known at request time. */}
      <Suspense fallback={<SignInForm />}>
        <SignInWithNext searchParams={searchParams} />
      </Suspense>
      <p className="mt-4 text-sm">
        <Link href="/forgot-password" className={textLink}>
          Forgot your password?
        </Link>
      </p>
      <AuthFooter>
        <p>
          New here?{" "}
          <Link href="/sign-up" className={textLink}>
            Create an account
          </Link>
        </p>
        <p className="mt-4">Or look around first, no account needed:</p>
        <GuestButton variant="secondary" className="mt-3 w-full" />
      </AuthFooter>
    </>
  );
}

const notices: Record<string, string> = {
  "link-expired": "That link has expired or was already used. Sign in, or ask for a new reset link.",
  "guest-unavailable": "The guest demo couldn't start just now. Please try again in a minute.",
  "guest-limit":
    "Too many demos were started from your network just now. Try again in an hour, or create an account.",
  "session-ended":
    "Your session ended, so you've been signed out. Guest demos are cleared after 24 hours. Sign in, or start a new guest demo.",
};

async function SignInWithNext({ searchParams }: Pick<PageProps<"/sign-in">, "searchParams">) {
  const { next, error } = await searchParams;
  const path = typeof next === "string" ? safeNextPath(next, "") : "";
  const notice = typeof error === "string" ? notices[error] : undefined;
  return <SignInForm next={path || undefined} notice={notice} />;
}
