/** The address the demo treats as already registered when that condition is on. */
export const TAKEN_EMAIL = "minji@seoul.kr";

export type Rule = "simple" | "strict";
export type Field = "email" | "password" | "confirm" | "terms";

export type EmailProblem = "emailEmpty" | "emailFormat" | "emailTaken";
export type PasswordProblem = "passwordEmpty" | "passwordShort" | "passwordMissing";
export type ConfirmProblem = "confirmEmpty" | "confirmMismatch";

/** The terms on the form; the first three must be agreed to, the last is up to the member. */
export const TERMS = ["age", "service", "privacy", "marketing"] as const;
export type Term = (typeof TERMS)[number];
export const REQUIRED_TERMS: readonly Term[] = ["age", "service", "privacy"];

/** Domains people often mistype, and the one they meant. */
const DOMAIN_TYPOS: Readonly<Record<string, string>> = {
  "gmial.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.con": "gmail.com",
  "naver.co": "naver.com",
  "naver.con": "naver.com",
  "navr.com": "naver.com",
  "hanmail.ne": "hanmail.net",
  "daum.ne": "daum.net",
};

/** The address someone most likely meant when its domain is a common typo, else null. */
export function suggestEmail(email: string): string | null {
  const at = email.lastIndexOf("@");
  if (at < 1) return null;
  const domain = email.slice(at + 1).toLowerCase();
  // Only the listed typos: a name such as "constructor" is not one of them.
  if (!Object.hasOwn(DOMAIN_TYPOS, domain)) return null;
  const fixed = `${email.slice(0, at)}@${DOMAIN_TYPOS[domain]}`;
  // A suggestion that is still not an address is no help.
  return emailProblem(fixed, false) ? null : fixed;
}

/** Whether the second password matches; nothing to say until there is a first one. */
export function confirmProblem(password: string, confirm: string): ConfirmProblem | null {
  if (password === "") return null;
  if (confirm === "") return "confirmEmpty";
  return confirm === password ? null : "confirmMismatch";
}

export interface PasswordCheck {
  readonly key: "letter" | "digit" | "symbol";
  readonly met: boolean;
}

export function emailProblem(email: string, taken: boolean): EmailProblem | null {
  if (email === "") return "emailEmpty";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "emailFormat";
  // Each part of the domain is letters, digits and inner hyphens, as domain names are.
  const labels = email.slice(email.lastIndexOf("@") + 1).split(".");
  if (!labels.every((label) => /^[a-z\d](?:[a-z\d-]*[a-z\d])?$/i.test(label))) {
    return "emailFormat";
  }
  if (taken && email.toLowerCase() === TAKEN_EMAIL) return "emailTaken";
  return null;
}

/** The kinds of character the strict rule asks for, and whether the password has each. */
export function passwordChecks(password: string): readonly PasswordCheck[] {
  return [
    { key: "letter", met: /[a-z]/i.test(password) },
    { key: "digit", met: /\d/.test(password) },
    // Punctuation and symbols on the keyboard; letters of other scripts are not symbols.
    { key: "symbol", met: /[!-/:-@[-`{-~]/.test(password) },
  ];
}

export function passwordProblem(password: string, rule: Rule): PasswordProblem | null {
  if (password === "") return "passwordEmpty";
  if (password.length < 8) return "passwordShort";
  if (rule === "strict" && passwordChecks(password).some((check) => !check.met)) {
    return "passwordMissing";
  }
  return null;
}
