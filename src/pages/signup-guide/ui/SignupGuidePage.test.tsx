import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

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
const confirm = () => form().getByLabelText("비밀번호 확인");
const term = (name: string | RegExp) => form().getByRole("checkbox", { name });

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
    const login = within(screen.getByRole("form", { name: "로그인" }));
    expect(login.getByRole("textbox", { name: "이메일" })).toHaveValue("minji@seoul.kr");
    expect(login.getByLabelText("비밀번호")).toHaveFocus();
    await user.click(login.getByRole("button", { name: "로그인" }));
    expect(login.getByText("비밀번호를 입력해 주세요.")).toBeVisible();
    await user.type(login.getByLabelText("비밀번호"), "hangang7");
    await user.click(login.getByRole("button", { name: "로그인" }));
    expect(login.getByLabelText("비밀번호")).toHaveValue("");
    expect(login.getByLabelText("비밀번호")).toHaveAccessibleDescription(
      "비밀번호가 맞지 않아요. 4번 더 틀리면 10분 동안 로그인할 수 없어요.",
    );
    await user.type(login.getByLabelText("비밀번호"), "hangang77");
    await user.click(login.getByRole("button", { name: "로그인" }));
    expect(screen.getByRole("heading", { name: "다시 만나 반가워요" })).toHaveFocus();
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
    await user.type(confirm(), "hangang7");
    await user.tab();
    expect(confirm()).toHaveAccessibleDescription("비밀번호가 서로 달라요.");
    await user.type(confirm(), "7");
    expect(confirm()).toHaveAttribute("aria-invalid", "false");

    // Agreeing to all ticks every box; dropping the optional one leaves the rest.
    await user.click(term("전체 동의 선택 항목 포함"));
    const each = form().getByRole("button", { name: "약관 하나씩 보기" });
    expect(each).toHaveAttribute("aria-expanded", "false");
    await user.click(each);
    expect(term("[필수] 이용약관")).toBeChecked();
    expect(term("[선택] 새 모임 소식 받기")).toBeChecked();
    await user.click(term("[선택] 새 모임 소식 받기"));
    expect(term("전체 동의 선택 항목 포함")).toHaveProperty("indeterminate", true);
    await user.click(form().getByRole("button", { name: "가입하기" }));
    expect(screen.getByRole("heading", { name: "가입을 환영해요" })).toHaveFocus();
    expect(
      screen.getByText("jiho@seoul.kr로 인증 메일을 보냈어요. 첫 모임부터 함께해요."),
    ).toBeVisible();
    expect(
      screen.getByText("새 모임 소식은 받지 않아요. 설정에서 언제든 켤 수 있어요."),
    ).toBeVisible();
    // Joining a run waits for the email to be verified from the inbox.
    await user.click(screen.getByRole("button", { name: "참석할게요" }));
    expect(screen.getByText("이메일 인증을 마치면 참석할 수 있어요.")).toBeVisible();
    const inbox = within(screen.getByRole("region", { name: "받은 메일" }));
    expect(inbox.getByText("이메일 주소를 인증해 주세요")).toBeVisible();
    await user.click(inbox.getByRole("button", { name: "이메일 인증하기" }));
    expect(screen.getByText("이메일 인증을 마쳤어요.")).toBeVisible();
    expect(screen.queryByRole("region", { name: "받은 메일" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "인증 메일 다시 보내기" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "참석할게요" }));
    expect(screen.getByRole("button", { name: "참석 예정" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("15명 참석")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "처음 화면으로" }));
    expect(email()).toHaveValue("");
  });

  it("asks for every required term and opens each one's text", async () => {
    const user = await renderGuide();
    await user.type(email(), "jiho@seoul.kr");
    await user.type(password(), "hangang77");
    await user.type(confirm(), "hangang77");
    await user.click(form().getByRole("button", { name: "약관 하나씩 보기" }));
    await user.click(term("[필수] 이용약관"));
    await user.click(term("[필수] 개인정보 수집·이용"));
    // Folding the list away does not hide the term that is left once sign-up is pressed.
    await user.click(form().getByRole("button", { name: "약관 하나씩 보기" }));
    await user.click(form().getByRole("button", { name: "가입하기" }));
    expect(term("전체 동의 선택 항목 포함")).toHaveFocus();
    expect(form().getByRole("button", { name: "약관 하나씩 보기" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    expect(form().getByText("필수 약관에 모두 동의해 주세요.")).toBeVisible();
    // The list can still be folded away after the error opened it.
    await user.click(form().getByRole("button", { name: "약관 하나씩 보기" }));
    expect(form().getByRole("button", { name: "약관 하나씩 보기" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await user.click(form().getByRole("button", { name: "약관 하나씩 보기" }));

    const view = form().getByRole("button", { name: "[필수] 이용약관 내용" });
    expect(view).toHaveAttribute("aria-expanded", "false");
    await user.click(view);
    expect(view).toHaveAttribute("aria-expanded", "true");
    expect(form().getByText(/모임 당일 취소는 한 달에 3번까지/)).toBeVisible();

    await user.click(term("[필수] 만 14세 이상이에요"));
    await user.click(form().getByRole("button", { name: "가입하기" }));
    expect(screen.getByRole("heading", { name: "가입을 환영해요" })).toHaveFocus();
  });

  it("offers the address people most likely meant when the domain is a common typo", async () => {
    const user = await renderGuide();
    await user.type(email(), "jiho@gmial.com");
    expect(form().getByText("jiho@gmail.com을 입력하려던 건가요?")).toBeVisible();
    await user.click(form().getByRole("button", { name: "이걸로 고치기" }));
    expect(email()).toHaveValue("jiho@gmail.com");
    expect(form().queryByText(/입력하려던 건가요/)).not.toBeInTheDocument();
  });

  it("sends the verification email again only after a wait", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = await renderGuide();
      await user.type(email(), "jiho@seoul.kr");
      await user.type(password(), "hangang77");
      await user.type(confirm(), "hangang77");
      await user.click(term("전체 동의 선택 항목 포함"));
      await user.click(form().getByRole("button", { name: "가입하기" }));
      expect(screen.getByText(/새 모임 소식 받기에 동의했어요/)).toBeVisible();
      await user.click(screen.getByRole("button", { name: "인증 메일 다시 보내기" }));
      expect(screen.getByText("jiho@seoul.kr로 인증 메일을 다시 보냈어요.")).toBeVisible();
      expect(screen.getByRole("button", { name: "30초 뒤에 다시 보낼 수 있어요" })).toBeDisabled();
      await act(() => vi.advanceTimersByTimeAsync(30_000));
      expect(screen.getByRole("button", { name: "인증 메일 다시 보내기" })).toBeEnabled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("locks log-in after five wrong passwords and points to the reset", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("이미 가입된 이메일"));
    await user.type(email(), "minji@seoul.kr");
    await user.tab();
    await user.click(form().getByRole("button", { name: "로그인하기" }));
    const login = within(screen.getByRole("form", { name: "로그인" }));
    for (let i = 0; i < 5; i += 1) {
      await user.type(login.getByLabelText("비밀번호"), "seoul1234");
      await user.click(login.getByRole("button", { name: "로그인" }));
    }
    expect(
      login.getByText(
        "비밀번호를 5번 틀려 10분 동안 로그인할 수 없어요. 비밀번호가 기억나지 않으면 재설정해 주세요.",
      ),
    ).toBeVisible();
    expect(login.getByLabelText("비밀번호")).toBeDisabled();
    expect(login.getByRole("button", { name: "로그인" })).toBeDisabled();
    await waitFor(() =>
      expect(login.getByRole("button", { name: "비밀번호를 잊었어요" })).toHaveFocus(),
    );
    // Going back to sign-up and in again does not lift the lock; the focus returns where it was.
    await user.click(login.getByRole("button", { name: "회원가입으로 돌아가기" }));
    await waitFor(() => expect(form().getByRole("button", { name: "로그인하기" })).toHaveFocus());
    await user.click(form().getByRole("button", { name: "로그인하기" }));
    expect(
      within(screen.getByRole("form", { name: "로그인" })).getByLabelText("비밀번호"),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "비밀번호를 잊었어요" })).toHaveFocus();
  });

  it("forgets the wrong passwords once the right one is entered", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("이미 가입된 이메일"));
    await user.type(email(), "minji@seoul.kr");
    await user.tab();
    const logIn = async (passwords: readonly string[]) => {
      await user.click(form().getByRole("button", { name: "로그인하기" }));
      const login = within(screen.getByRole("form", { name: "로그인" }));
      for (const typed of passwords) {
        await user.type(login.getByLabelText("비밀번호"), typed);
        await user.click(login.getByRole("button", { name: "로그인" }));
      }
      return login;
    };
    await logIn(["seoul1", "seoul2", "seoul3", "seoul4", "hangang77"]);
    await user.click(screen.getByRole("button", { name: "처음 화면으로" }));
    await user.type(email(), "minji@seoul.kr");
    await user.tab();
    const login = await logIn(["seoul5"]);
    expect(login.getByText(/4번 더 틀리면/)).toBeVisible();
    expect(login.getByLabelText("비밀번호")).toBeEnabled();
  });

  it("sends a password reset link from the log-in screen", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("이미 가입된 이메일"));
    await user.type(email(), "minji@seoul.kr");
    await user.tab();
    await user.click(form().getByRole("button", { name: "로그인하기" }));
    const forgot = screen.getByRole("button", { name: "비밀번호를 잊었어요" });
    await user.click(forgot);
    const reset = within(screen.getByRole("form", { name: "비밀번호 재설정" }));
    expect(reset.getByRole("heading", { name: "비밀번호 재설정" })).toHaveFocus();
    const field = reset.getByRole("textbox", { name: "이메일" });
    expect(field).toHaveValue("minji@seoul.kr");
    await user.clear(field);
    await user.type(field, "minji@");
    await user.click(reset.getByRole("button", { name: "재설정 링크 보내기" }));
    expect(field).toHaveFocus();
    expect(field).toHaveAttribute("aria-invalid", "true");
    await user.type(field, "seoul.kr");
    await user.click(reset.getByRole("button", { name: "재설정 링크 보내기" }));
    expect(
      reset.getByText("minji@seoul.kr로 링크를 보냈어요. 30분 안에 열어 주세요."),
    ).toBeVisible();
    expect(reset.getByRole("button", { name: "30초 뒤에 다시 보낼 수 있어요" })).toBeDisabled();
    await user.click(reset.getByRole("button", { name: "로그인으로 돌아가기" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "비밀번호를 잊었어요" })).toHaveFocus(),
    );
    // The wait before another mail goes on while the reset screen is closed.
    await user.click(screen.getByRole("button", { name: "비밀번호를 잊었어요" }));
    expect(screen.getByRole("button", { name: /초 뒤에 다시 보낼 수 있어요$/ })).toBeDisabled();
  });

  it("shows the password while it is typed when asked", async () => {
    const user = await renderGuide();
    await user.type(password(), "hangang77");
    expect(password()).toHaveAttribute("type", "password");
    await user.click(form().getByRole("button", { name: "비밀번호 보기" }));
    expect(password()).toHaveAttribute("type", "text");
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
