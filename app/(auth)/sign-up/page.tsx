import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/auth/auth-forms";
import { AuthFooter, AuthHeading, textLink } from "../auth-heading";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <>
      <AuthHeading title="Create an account">Keep your groups and balances, on any device.</AuthHeading>
      <SignUpForm />
      <AuthFooter>
        <p>
          Already have an account?{" "}
          <Link href="/sign-in" className={textLink}>
            Sign in
          </Link>
        </p>
      </AuthFooter>
    </>
  );
}
