import { unstable_rethrow } from "next/navigation";

/**
 * What a form says when its request never came back. A validation problem is the server's answer
 * (the action returns it); these are for when there is no answer: the connection dropped, or the
 * server failed in a way it didn't report. They don't promise that nothing changed: a connection
 * can drop after the server has done the work. What was typed stays in the form either way.
 */
export const NETWORK_ERROR = "We couldn't reach the server. Check your connection, then try again.";
export const SERVER_ERROR = "Something went wrong on our side. Try again in a moment.";

/** A dropped connection is temporary and worth retrying; anything else is on the server. */
export function failureMessage(error: unknown, online: boolean | undefined = currentlyOnline()): string {
  // fetch rejects with a TypeError when the request never completes ("Failed to fetch", "Load failed").
  return online === false || error instanceof TypeError ? NETWORK_ERROR : SERVER_ERROR;
}

function currentlyOnline(): boolean | undefined {
  return typeof navigator === "undefined" ? undefined : navigator.onLine;
}

/** Never put these back in a form: secrets, and React's and Turnstile's own fields. */
const NOT_KEPT = /^(\$ACTION|password$|confirmPassword$|cf-turnstile-response$|captchaToken$)/;

/** The form's text fields, to put back after a failed request (React resets the form after each submit). */
export function formValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string" && !NOT_KEPT.test(key) && !(key in values)) values[key] = value;
  }
  return values;
}

type FormState = { error?: string };

/**
 * Wraps a form's server action for `useActionState`, so a request that fails without an answer
 * becomes the form's own error message instead of replacing the page with an error screen. What
 * was typed comes back as `values`, the shape every form already reads its `defaultValue`s from.
 * `redirect()` and `notFound()` still pass through.
 */
export function resilient<S extends FormState>(action: (state: S, formData: FormData) => Promise<S>) {
  return async (state: S, formData: FormData): Promise<S> => {
    try {
      return await action(state, formData);
    } catch (error) {
      unstable_rethrow(error);
      console.error(error);
      return { ...state, error: failureMessage(error), values: formValues(formData) };
    }
  };
}

/** The same for an action called directly (a row's Delete): its `{ error }` result, or the failure's message. */
export async function attempt<R extends { error?: string }>(run: () => Promise<R>): Promise<R | { error: string }> {
  try {
    return await run();
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return { error: failureMessage(error) };
  }
}
