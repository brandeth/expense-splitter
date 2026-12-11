import { describe, expect, it } from "vitest";
import { CAPTCHA_FIELD, captchaTokenFrom } from "./captcha";

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [name, value] of Object.entries(entries)) data.set(name, value);
  return data;
}

describe("captchaTokenFrom", () => {
  it("returns the posted token", () => {
    expect(captchaTokenFrom(form({ [CAPTCHA_FIELD]: "0.abc-123" }))).toBe("0.abc-123");
  });

  it("trims whitespace", () => {
    expect(captchaTokenFrom(form({ [CAPTCHA_FIELD]: "  tok  " }))).toBe("tok");
  });

  it("treats a missing or empty field as no token", () => {
    expect(captchaTokenFrom(form({}))).toBeUndefined();
    expect(captchaTokenFrom(form({ [CAPTCHA_FIELD]: "" }))).toBeUndefined();
    expect(captchaTokenFrom(form({ [CAPTCHA_FIELD]: "   " }))).toBeUndefined();
  });

  it("ignores a file posted under the field name", () => {
    const data = new FormData();
    data.set(CAPTCHA_FIELD, new Blob(["x"]), "token.txt");
    expect(captchaTokenFrom(data)).toBeUndefined();
  });
});
