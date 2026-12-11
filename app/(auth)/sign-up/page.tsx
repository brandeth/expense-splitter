import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/auth/auth-forms";
import { getCurrentUser } from "@/lib/data/auth";
import { AuthFooter, AuthHeading, textLink } from "../auth-heading";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <>
      {/* Only the words change for a guest, so the form never remounts. */}
      <Suspense fallback={<VisitorHeading />}>
        <Heading />
      </Suspense>
      <SignUpForm />
      <AuthFooter>
        <p>
          Already have an account?{" "}
          <Link href="/sign-in" className={textLink}>
            Sign in
          </Link>
        </p>
        <Suspense fallback={null}>
          <GuestNote />
        </Suspense>
      </AuthFooter>
    </>
  );
}

function VisitorHeading() {
  return <AuthHeading title="Create an account">Keep your groups and balances, on any device.</AuthHeading>;
}

async function Heading() {
  const user = await getCurrentUser();
  if (!user?.isGuest) return <VisitorHeading />;
  return (
    <AuthHeading title="Keep your demo">
      Create an account and the demo groups, with everything you&apos;ve changed, stay yours, on any device.
    </AuthHeading>
  );
}

async function GuestNote() {
  const user = await getCurrentUser();
  if (!user?.isGuest) return null;
  return <p className="mt-3">Rather start fresh? Leave the demo from the menu first, then sign up.</p>;
}
