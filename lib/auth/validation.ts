/** Must match `auth.minimum_password_length` in supabase/config.jsonc and the hosted project. */
export const MIN_PASSWORD_LENGTH = 8;

export type FieldErrors = Partial<Record<"email" | "password" | "displayName", string>>;

export function validateEmail(value: string): string | undefined {
  if (!value) return "Enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Enter an email address like name@example.com.";
  return undefined;
}

export function validateNewPassword(value: string): string | undefined {
  if (!value) return "Choose a password.";
  if (value.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  return undefined;
}

export function validateDisplayName(value: string): string | undefined {
  if (!value) return "Enter your name.";
  if (value.length > 80) return "Keep your name under 80 characters.";
  return undefined;
}

/** Reads a trimmed text field from a form submission. */
export function textField(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}
