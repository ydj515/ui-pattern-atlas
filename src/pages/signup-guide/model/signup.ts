/** The address the demo treats as already registered when that condition is on. */
export const TAKEN_EMAIL = "minji@seoul.kr";

export type Rule = "simple" | "strict";
export type Field = "email" | "password" | "terms";

export type EmailProblem = "emailEmpty" | "emailFormat" | "emailTaken";
export type PasswordProblem = "passwordEmpty" | "passwordShort" | "passwordMissing";

export interface PasswordCheck {
  readonly key: "letter" | "digit" | "symbol";
  readonly met: boolean;
}

export function emailProblem(email: string, taken: boolean): EmailProblem | null {
  if (email === "") return "emailEmpty";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return "emailFormat";
  if (taken && email.toLowerCase() === TAKEN_EMAIL) return "emailTaken";
  return null;
}

/** The kinds of character the strict rule asks for, and whether the password has each. */
export function passwordChecks(password: string): readonly PasswordCheck[] {
  return [
    { key: "letter", met: /[a-z]/i.test(password) },
    { key: "digit", met: /\d/.test(password) },
    { key: "symbol", met: /[^a-z\d\s]/i.test(password) },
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
