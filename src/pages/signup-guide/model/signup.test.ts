import { describe, expect, it } from "vitest";

import { emailProblem, passwordChecks, passwordProblem } from "@/pages/signup-guide/model/signup";

describe("sign-up checks", () => {
  it("finds what is wrong with an email, the taken address only when that condition is on", () => {
    expect(emailProblem("", false)).toBe("emailEmpty");
    expect(emailProblem("minji@", false)).toBe("emailFormat");
    expect(emailProblem("minji@seoul", false)).toBe("emailFormat");
    expect(emailProblem("minji@seoul.kr", false)).toBeNull();
    expect(emailProblem("Minji@Seoul.kr", true)).toBe("emailTaken");
    expect(emailProblem("jiho@seoul.kr", true)).toBeNull();
  });

  it("asks for length first, then the kinds of character only under the strict rule", () => {
    expect(passwordProblem("", "simple")).toBe("passwordEmpty");
    expect(passwordProblem("hangang", "strict")).toBe("passwordShort");
    expect(passwordProblem("hangang7", "simple")).toBeNull();
    expect(passwordProblem("hangang7", "strict")).toBe("passwordMissing");
    expect(passwordProblem("hangang7!", "strict")).toBeNull();
    expect(passwordChecks("hangang7").map((check) => check.met)).toEqual([true, true, false]);
  });
});
