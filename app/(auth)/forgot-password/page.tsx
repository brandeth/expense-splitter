import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/auth-forms";
import { AuthFooter, AuthHeading, textLink } from "../auth-heading";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Reset your password">
        Enter the email you signed up with and we&apos;ll send you a link to choose a new password.
      </AuthHeading>
      <ForgotPasswordForm />
      <AuthFooter>
        <p>
          Remembered it?{" "}
          <Link href="/sign-in" className={textLink}>
            Back to sign in
          </Link>
        </p>
      </AuthFooter>
    </>
  );
}
