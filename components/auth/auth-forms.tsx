"use client";

import { useActionState, useRef } from "react";
import { useFormStatus } from "react-dom";
import { MailCheck } from "lucide-react";
import { FormError } from "@/components/groups/form-error";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { useFocusFirstError } from "@/components/ui/use-focus-first-error";
import {
  requestPasswordReset,
  signIn,
  signUp,
  updatePassword,
  type AuthFormState,
} from "@/lib/auth/actions";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/validation";
import { useCaptcha } from "./use-captcha";
import { resilient } from "@/lib/action-failure";

const initialState: AuthFormState = {};

const failed = (state: AuthFormState) => Boolean(state.error || state.fieldErrors);

function SubmitButton({
  children,
  pendingLabel,
  waiting = false,
}: {
  children: React.ReactNode;
  pendingLabel: string;
  /** Waiting for the bot check before submitting. */
  waiting?: boolean;
}) {
  const { pending } = useFormStatus();
  const busy = pending || waiting;
  return (
    <Button type="submit" className="w-full" disabled={busy} aria-disabled={busy}>
      {busy ? pendingLabel : children}
    </Button>
  );
}

function SuccessMessage({ message }: { message: string }) {
  return (
    <div role="status" className="flex items-start gap-3 rounded-md border border-border bg-surface px-4 py-4 text-sm">
      <MailCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-accent" />
      <p>{message}</p>
    </div>
  );
}

export function SignInForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action] = useActionState(resilient(signIn), initialState);
  const { attach, form, onSubmit, field: captchaField, waiting } = useCaptcha({ resetKey: state });
  useFocusFirstError(form, state, failed(state));
  return (
    <form ref={attach} action={action} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormError message={state.error ?? notice} />
      {next && <input type="hidden" name="next" value={next} />}
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        autoFocus
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
      />
      {captchaField}
      <SubmitButton pendingLabel="Signing in…" waiting={waiting}>
        Sign in
      </SubmitButton>
    </form>
  );
}

export function SignUpForm() {
  const [state, action] = useActionState(resilient(signUp), initialState);
  const { attach, form, onSubmit, field: captchaField, waiting } = useCaptcha({ resetKey: state });
  useFocusFirstError(form, state, failed(state));
  if (state.message) return <SuccessMessage message={state.message} />;
  return (
    <form ref={attach} action={action} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormError message={state.error} />
      <TextField
        label="Your name"
        name="displayName"
        autoComplete="name"
        required
        autoFocus
        hint="Shown to people in your groups."
        defaultValue={state.values?.displayName}
        error={state.fieldErrors?.displayName}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={MIN_PASSWORD_LENGTH}
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        error={state.fieldErrors?.password}
      />
      {captchaField}
      <SubmitButton pendingLabel="Creating account…" waiting={waiting}>
        Create account
      </SubmitButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action] = useActionState(resilient(requestPasswordReset), initialState);
  const { attach, form, onSubmit, field: captchaField, waiting } = useCaptcha({ resetKey: state });
  useFocusFirstError(form, state, failed(state));
  if (state.message) return <SuccessMessage message={state.message} />;
  return (
    <form ref={attach} action={action} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FormError message={state.error} />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        required
        autoFocus
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      {captchaField}
      <SubmitButton pendingLabel="Sending link…" waiting={waiting}>
        Send reset link
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action] = useActionState(resilient(updatePassword), initialState);
  const form = useRef<HTMLFormElement>(null);
  useFocusFirstError(form, state, failed(state));
  return (
    <form ref={form} action={action} noValidate className="flex flex-col gap-4">
      <FormError message={state.error} />
      <TextField
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        autoFocus
        minLength={MIN_PASSWORD_LENGTH}
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
        error={state.fieldErrors?.password}
      />
      <SubmitButton pendingLabel="Saving…">Save new password</SubmitButton>
    </form>
  );
}
