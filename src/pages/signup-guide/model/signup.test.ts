import { describe, expect, it } from "vitest";

import {
  confirmProblem,
  emailProblem,
  passwordChecks,
  passwordProblem,
  suggestEmail,
} from "@/pages/signup-guide/model/signup";

describe("sign-up checks", () => {
  it("finds what is wrong with an email, the taken address only when that condition is on", () => {
    expect(emailProblem("", false)).toBe("emailEmpty");
    expect(emailProblem("minji@", false)).toBe("emailFormat");
    expect(emailProblem("minji@seoul", false)).toBe("emailFormat");
    expect(emailProblem("minji@seoul.kr", false)).toBeNull();
    expect(emailProblem("jiho@-example.com", false)).toBe("emailFormat");
    expect(emailProblem("jiho@my-club.co.kr", false)).toBeNull();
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
    // Hangul is not a symbol.
    expect(passwordChecks("한글abc1xx").map((check) => check.met)).toEqual([true, true, false]);
    expect(passwordProblem("abc1234!", "strict")).toBeNull();
  });

  it("checks the second password only once there is a first", () => {
    expect(confirmProblem("", "")).toBeNull();
    expect(confirmProblem("hangang77", "")).toBe("confirmEmpty");
    expect(confirmProblem("hangang77", "hangang7")).toBe("confirmMismatch");
    expect(confirmProblem("hangang77", "hangang77")).toBeNull();
  });

  it("suggests the domain people meant for common typos only", () => {
    expect(suggestEmail("jiho@gmial.com")).toBe("jiho@gmail.com");
    expect(suggestEmail("jiho@Naver.con")).toBe("jiho@naver.com");
    expect(suggestEmail("jiho@seoul.kr")).toBeNull();
    expect(suggestEmail("@gmial.com")).toBeNull();
    expect(suggestEmail("jiho@constructor")).toBeNull();
    expect(suggestEmail("jiho@@gmial.com")).toBeNull();
  });
});
