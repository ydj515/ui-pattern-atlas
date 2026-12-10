import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/running-club-signup"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const form = () => within(screen.getByRole("form", { name: "회원가입" }));
const email = () => form().getByRole("textbox", { name: "이메일" });
const password = () => form().getByLabelText("비밀번호");

describe("sign-up guide", () => {
  it("points out a field's mistake once people leave it", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "회원가입 폼의 오류를 언제 알려 줄까?",
    );
    expect(choice().getByText("칸을 벗어날 때", { selector: "p" })).toBeVisible();
    expect(choice().getByRole("heading", { level: 4, name: "가입을 누를 때" })).toBeVisible();
    expect(choice().getByText(/고칠 곳을 맨 위에 모아 보여 줘/)).toBeVisible();
    await user.type(email(), "minji@");
    expect(email()).not.toHaveAttribute("aria-invalid", "true");
    await user.tab();
    expect(email()).toHaveAttribute("aria-invalid", "true");
    expect(email()).toHaveAccessibleDescription("이메일 형식이 아니에요. 예: minji@seoul.kr");
    await user.type(email(), "seoul.kr");
    expect(email()).toHaveAttribute("aria-invalid", "false");
  });

  it("flags half-written values while typing", async () => {
    const user = await renderGuide();
    await user.click(method("입력하는 동안"));
    await user.type(email(), "m");
    expect(email()).toHaveAttribute("aria-invalid", "true");
  });

  it("shows each strict rule being met while typing", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "영문·숫자·특수문자" }));
    expect(choice().getByText("입력하는 동안", { selector: "p" })).toBeVisible();
    await user.click(method("입력하는 동안"));
    await user.type(password(), "hangang7");
    expect(password()).toHaveAccessibleDescription(/특수문자 미충족/);
    expect(password()).toHaveAccessibleDescription(/빠진 조건: 특수문자/);
    await user.type(password(), "!");
    expect(password()).toHaveAttribute("aria-invalid", "false");
  });

  it("tells people an email is taken and offers to log in", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("이미 가입된 이메일"));
    await user.type(email(), "minji@seoul.kr");
    await user.tab();
    expect(form().getByText("이미 가입된 이메일이에요.")).toBeVisible();
    await user.click(form().getByRole("button", { name: "로그인하기" }));
    expect(await screen.findByText("로그인 화면으로 이동해요.")).toBeVisible();
  });

  it("gathers everything to fix at the top on sign-up and reads it once", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("화면 낭독기로 입력"));
    expect(choice().getByText("가입을 누를 때", { selector: "p" })).toBeVisible();
    await user.click(method("가입을 누를 때"));
    await user.type(email(), "minji@");
    await user.tab();
    expect(email()).not.toHaveAttribute("aria-invalid", "true");
    await user.click(form().getByRole("button", { name: "가입하기" }));
    const summary = form().getByRole("group", { name: "고칠 곳이 3개 있어요" });
    expect(summary).toHaveFocus();
    expect(screen.getByText("1번 읽음")).toBeVisible();
    await user.click(within(summary).getByRole("button", { name: /이메일 형식이 아니에요/ }));
    expect(email()).toHaveFocus();
  });

  it("signs up once everything is right", async () => {
    const user = await renderGuide();
    await user.type(email(), "jiho@seoul.kr");
    await user.type(password(), "hangang77");
    await user.click(form().getByRole("checkbox", { name: /이용약관/ }));
    await user.click(form().getByRole("button", { name: "가입하기" }));
    expect(
      await screen.findByText("가입을 마쳤어요. jiho@seoul.kr로 인증 메일을 보냈어요."),
    ).toBeVisible();
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/running-club-signup"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "When should a sign-up form point out mistakes?",
    );
    expect(screen.getByRole("form", { name: "Sign up" })).toBeVisible();
  });
});
