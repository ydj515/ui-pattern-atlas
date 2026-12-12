import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide(options?: Parameters<typeof userEvent.setup>[0]) {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/sign-in-code"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup(options);
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const box = (index: number) => screen.getByRole("textbox", { name: `인증번호 ${index}/6자리` });
const signedIn = () => screen.getByRole("status");

describe("sign-in code guide", () => {
  it("fills the boxes as digits are typed and signs in", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "인증번호를 어떻게 넣게 할까?",
    );
    expect(choice().getByText("한 칸 입력", { selector: "p" })).toBeVisible();
    expect(screen.getByText(/인증번호 482913/)).toBeVisible();
    await user.click(box(1));
    await user.keyboard("4829");
    expect(box(5)).toHaveFocus();
    await user.keyboard("{Backspace}{Backspace}");
    expect(box(4)).toHaveValue("");
    expect(box(3)).toHaveFocus();
    await user.keyboard("2913");
    expect(signedIn()).toHaveTextContent("로그인했어요");
  });

  it("says when the code does not match, and fixes one digit in place", async () => {
    const user = await renderGuide();
    await user.click(box(1));
    await user.keyboard("482914");
    expect(screen.getByText("인증번호가 맞지 않아요. 다시 확인해 주세요.")).toBeVisible();
    expect(screen.getByText("남은 기회 4번")).toBeVisible();
    expect(box(6)).toBeInvalid();
    await user.click(box(5));
    await user.keyboard("2");
    expect([1, 2, 3, 4, 5, 6].map((index) => (box(index) as HTMLInputElement).value).join("")).toBe(
      "482924",
    );
  });

  it("empties a box with Delete or Cut", async () => {
    const user = await renderGuide();
    await user.click(box(1));
    await user.keyboard("48");
    await user.click(box(1));
    await user.keyboard("{Delete}");
    expect(box(1)).toHaveValue("8");
    expect(box(2)).toHaveValue("");
    (box(1) as HTMLInputElement).select();
    await user.cut();
    expect(box(1)).toHaveValue("");
    expect(box(1)).toHaveFocus();
    // Letters still do not go in.
    await user.keyboard("a");
    expect(box(1)).toHaveValue("");
  });

  it("puts a digit typed past the end in the first empty box", async () => {
    const user = await renderGuide();
    await user.click(box(1));
    await user.keyboard("48");
    await user.click(box(6));
    await user.keyboard("2");
    expect(box(3)).toHaveValue("2");
    expect(box(6)).toHaveValue("");
  });

  it("keeps the codes sent today after signing out", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "인증번호 다시 받기 (4번 남음)" }));
    await user.click(box(1));
    await user.keyboard("730516");
    await user.click(screen.getByRole("button", { name: "로그아웃" }));
    // The newest code stays the one to use; the first is not sent again.
    expect(screen.getByText(/인증번호 730516/)).toBeVisible();
    expect(screen.getByRole("button", { name: "30초 뒤에 다시 받을 수 있어요" })).toBeDisabled();
  });

  it.each(["내 노트북", "회의실 PC"])(
    "stops the mail link signing in after ten minutes on %s",
    async (device) => {
      vi.useFakeTimers({ toFake: ["Date"] });
      try {
        const user = await renderGuide();
        await user.click(screen.getByRole("button", { name: device }));
        await user.click(method("메일 링크"));
        await act(() => vi.advanceTimersByTimeAsync(601_000));
        await user.click(screen.getByRole("button", { name: "로그인하기" }));
        expect(
          screen.getByText("링크 유효 시간이 지났어요. 링크를 다시 받아 주세요."),
        ).toBeVisible();
        expect(screen.queryByRole("status")).not.toBeInTheDocument();
      } finally {
        vi.useRealTimers();
      }
    },
  );

  it("stops taking a code after five misses until a new one is sent", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = await renderGuide();
      await user.click(box(1));
      await user.keyboard("000000");
      // Each change to the last digit is another try.
      for (let miss = 1; miss < 5; miss += 1) {
        await user.click(box(6));
        await user.keyboard(String(miss));
      }
      expect(screen.getByText(/5번 틀려서 이 인증번호는 더 쓸 수 없어요/)).toBeVisible();
      expect(box(1)).toBeDisabled();

      await user.click(screen.getByRole("button", { name: "인증번호 다시 받기 (4번 남음)" }));
      expect(screen.getByText("새 인증번호를 보냈어요.")).toBeVisible();
      expect(screen.getByText(/인증번호 730516/)).toBeVisible();
      expect(screen.getByRole("button", { name: "30초 뒤에 다시 받을 수 있어요" })).toBeDisabled();
      // The first code no longer signs in once a newer one has gone out.
      await user.click(box(1));
      await user.keyboard("482913");
      expect(screen.getByText(/이전 인증번호예요/)).toBeVisible();
      await user.click(box(1));
      await user.keyboard("{Backspace>6/}730516");
      expect(signedIn()).toHaveTextContent("로그인했어요");
      expect(signedIn()).toHaveTextContent("브라우저를 닫으면 로그아웃돼요.");
    } finally {
      vi.useRealTimers();
    }
  });

  it("stops sending codes after five a day", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = await renderGuide();
      for (let left = 4; left > 0; left -= 1) {
        await user.click(
          screen.getByRole("button", { name: `인증번호 다시 받기 (${left}번 남음)` }),
        );
        await act(() => vi.advanceTimersByTimeAsync(30_000));
      }
      expect(
        screen.getByText("인증번호는 하루 5번까지 받을 수 있어요. 내일 다시 시도해 주세요."),
      ).toBeVisible();
      expect(screen.queryByRole("button", { name: /인증번호 다시 받기/ })).not.toBeInTheDocument();
      await user.click(box(1));
      await user.keyboard("281947");
      expect(signedIn()).toHaveTextContent("로그인했어요");
    } finally {
      vi.useRealTimers();
    }
  });

  it("lets a code run out after three minutes", async () => {
    // Only the clock is faked, so the countdown moves only when the test moves it.
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      const user = await renderGuide();
      expect(screen.getByText("남은 시간 3:00")).toBeVisible();
      await act(() => vi.advanceTimersByTimeAsync(61_000));
      expect(await screen.findByText("남은 시간 1:59")).toBeVisible();
      await act(() => vi.advanceTimersByTimeAsync(120_000));
      expect(await screen.findByText("유효 시간이 지났어요")).toBeVisible();
      await user.click(box(1));
      await user.keyboard("482913");
      expect(screen.getByText("인증번호 유효 시간이 지났어요. 새로 받아 주세요.")).toBeVisible();
      expect(screen.queryByRole("status")).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it("warns against staying signed in on a shared PC and signs out", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "회의실 PC" }));
    const keep = screen.getByRole("checkbox", { name: "로그인 상태 유지" });
    expect(keep).toHaveAccessibleDescription("여러 사람이 쓰는 PC에서는 켜지 마세요.");
    await user.click(keep);
    await user.click(box(1));
    await user.keyboard("482913");
    expect(signedIn()).toHaveTextContent("30일 동안 로그인 상태가 유지돼요.");
    await user.click(screen.getByRole("button", { name: "로그아웃" }));
    expect(screen.getByText("로그아웃했어요.")).toBeVisible();
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "인증번호를 입력해 주세요" })).toHaveFocus(),
    );
    expect(screen.getByRole("checkbox", { name: "로그인 상태 유지" })).not.toBeChecked();
  });

  it("offers the code from the text above the keyboard in one field", async () => {
    const user = await renderGuide();
    await user.click(method("한 칸 입력"));
    const field = screen.getByRole("textbox", { name: "인증번호 6자리" });
    expect(field).toHaveAttribute("autocomplete", "one-time-code");
    await user.click(screen.getByRole("button", { name: "메시지에서 가져오기 482913" }));
    expect(signedIn()).toHaveTextContent("로그인했어요");
  });

  it("reads every box on its own to a screen reader", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("화면 낭독기 사용"));
    await user.click(box(1));
    await user.keyboard("48");
    const log = within(screen.getByRole("list", { name: "화면 낭독기가 읽은 내용" }));
    expect(log.getAllByRole("listitem").map((item) => item.textContent)).toEqual([
      "인증번호 1/6자리, 편집 창",
      "인증번호 2/6자리, 편집 창",
      "인증번호 3/6자리, 편집 창",
    ]);
  });

  it("signs in with the mail link only where the mail opens", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "내 노트북" }));
    expect(choice().getByText("메일 링크", { selector: "p" })).toBeVisible();
    await user.click(method("메일 링크"));
    expect(screen.getByRole("region", { name: "이 노트북 · 메일" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "로그인하기" }));
    expect(signedIn()).toHaveTextContent("로그인했어요");

    await user.click(screen.getByRole("button", { name: "회의실 PC" }));
    await user.click(screen.getByRole("button", { name: "메일 다시 보내기" }));
    expect(screen.getByText("로그인 링크를 다시 보냈어요.")).toBeVisible();
    expect(choice().getByText("칸 나눈 입력", { selector: "p" })).toBeVisible();
    expect(screen.getByRole("region", { name: "내 휴대폰 · 메일" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "로그인하기" }));
    expect(
      await screen.findByText("휴대폰에서 로그인됐어요. 회의실 PC는 그대로예요."),
    ).toBeVisible();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/sign-in-code"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "How should people enter a sign-in code?",
    );
    expect(screen.getByRole("textbox", { name: "Code digit 1 of 6" })).toBeVisible();
  });
});
