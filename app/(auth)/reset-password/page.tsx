import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/auth-forms";
import { AuthHeading } from "../auth-heading";

export const metadata: Metadata = { title: "Choose a new password" };

// Reached from the reset email via /auth/confirm, which signs the user in.
// The proxy sends visitors without a session to sign in.
export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeading title="Choose a new password">You&apos;ll stay signed in on this device.</AuthHeading>
      <ResetPasswordForm />
    </>
  );
}
