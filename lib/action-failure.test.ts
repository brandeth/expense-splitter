import { describe, expect, it } from "vitest";
import { notFound, redirect } from "next/navigation";
import { NETWORK_ERROR, SERVER_ERROR, attempt, failureMessage, formValues, resilient } from "./action-failure";

describe("failureMessage", () => {
  it("treats a request that never completed as a connection problem", () => {
    expect(failureMessage(new TypeError("Failed to fetch"), true)).toBe(NETWORK_ERROR);
  });

  it("treats anything while offline as a connection problem", () => {
    expect(failureMessage(new Error("boom"), false)).toBe(NETWORK_ERROR);
  });

  it("treats other failures as the server's, never showing the raw message", () => {
    const message = failureMessage(new Error("relation \"expenses\" does not exist"), true);
    expect(message).toBe(SERVER_ERROR);
    expect(message).not.toContain("relation");
  });
});

describe("formValues", () => {
  it("keeps the text fields, first value per name", () => {
    const data = new FormData();
    data.append("name", "Trip to Japan");
    data.append("memberName", "Jordan");
    data.append("memberName", "Sam");
    expect(formValues(data)).toEqual({ name: "Trip to Japan", memberName: "Jordan" });
  });

  it("never keeps passwords, captcha tokens or React's own fields", () => {
    const data = new FormData();
    data.append("email", "alex@example.com");
    data.append("password", "hunter22");
    data.append("cf-turnstile-response", "token");
    data.append("captchaToken", "token");
    data.append("$ACTION_ID_abc", "");
    expect(formValues(data)).toEqual({ email: "alex@example.com" });
  });
});

describe("resilient", () => {
  it("passes the action's own result through", async () => {
    const action = resilient<{ error?: string; done?: number }>(async () => ({ done: 1 }));
    expect(await action({}, new FormData())).toEqual({ done: 1 });
  });

  it("turns a dropped request into the form's error and keeps what was typed", async () => {
    const action = resilient<{ error?: string; done?: number; values?: Record<string, string> }>(async () => {
      throw new TypeError("Failed to fetch");
    });
    const data = new FormData();
    data.append("name", "Camping");
    expect(await action({ done: 2 }, data)).toEqual({
      done: 2,
      error: failureMessage(new TypeError("x")),
      values: { name: "Camping" },
    });
  });

  it("lets redirect and notFound through", async () => {
    await expect(resilient<{ error?: string }>(async () => redirect("/groups"))({}, new FormData())).rejects.toThrow();
    await expect(resilient<{ error?: string }>(async () => notFound())({}, new FormData())).rejects.toThrow();
  });
});

describe("attempt", () => {
  it("returns the action's result, or the failure's message", async () => {
    expect(await attempt(async () => ({}))).toEqual({});
    expect(await attempt(async () => ({ error: "Not allowed." }))).toEqual({ error: "Not allowed." });
    expect(await attempt(async () => Promise.reject(new Error("db down")))).toEqual({ error: SERVER_ERROR });
  });
});
