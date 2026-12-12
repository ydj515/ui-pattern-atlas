import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/playlist-order"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const songs = () =>
  within(screen.getByRole("list", { name: "퇴근길" }))
    .getAllByRole("listitem")
    .map((item) => item.querySelector("p")!.textContent);
const status = () => screen.getByRole("status");

describe("playlist order guide", () => {
  it("moves the song with the keyboard on its drag handle", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "재생목록 순서를 어떻게 바꾸게 할까?",
    );
    expect(choice().getByText("손잡이 끌기", { selector: "p" })).toBeVisible();
    expect(songs()[4]).toBe("첫눈 오는 날");
    const handle = screen.getByRole("button", { name: "첫눈 오는 날 순서 바꾸기" });
    handle.focus();
    await user.keyboard(" ");
    expect(status()).toHaveTextContent("첫눈 오는 날, 들었어요.");
    await user.keyboard("{ArrowUp}{ArrowUp}");
    expect(status()).toHaveTextContent("첫눈 오는 날, 6곡 중 3번째");
    expect(handle).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(songs()[4]).toBe("첫눈 오는 날");
    await user.keyboard(" {ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp} ");
    expect(songs()[0]).toBe("첫눈 오는 날");
    expect(status()).toHaveTextContent("첫눈 오는 날, 1번째에 내려놓았어요.");
    expect(await screen.findByText("첫눈 오는 날이 맨 위로 올라갔어요.")).toBeVisible();
  });

  it("moves the song one place a press with the up button", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("키보드로 사용"));
    expect(choice().getByText("위아래 버튼", { selector: "p" })).toBeVisible();
    await user.click(method("위아래 버튼"));
    expect(screen.getByRole("button", { name: "늦은 버스 위로" })).toBeDisabled();
    for (let press = 0; press < 4; press += 1) {
      await user.click(screen.getByRole("button", { name: "첫눈 오는 날 위로" }));
    }
    expect(songs()[0]).toBe("첫눈 오는 날");
    expect(screen.getByRole("button", { name: "첫눈 오는 날 아래로" })).toHaveFocus();
    expect(screen.getByText("누른 횟수 4번")).toBeVisible();
  });

  it("sends the song to the top of a long list from its menu", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "20곡" }));
    expect(choice().getByText("더보기 메뉴", { selector: "p" })).toBeVisible();
    await user.click(method("더보기 메뉴"));
    expect(songs()[16]).toBe("첫눈 오는 날");
    await user.click(screen.getByRole("button", { name: "첫눈 오는 날 더보기" }));
    const menu = within(screen.getByRole("menu", { name: "첫눈 오는 날 더보기" }));
    expect(menu.getByRole("menuitem", { name: "맨 위로" })).toHaveFocus();
    await user.click(menu.getByRole("menuitem", { name: "맨 위로" }));
    expect(songs()[0]).toBe("첫눈 오는 날");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByText("누른 횟수 2번")).toBeVisible();
  });

  it("closes the menu with Escape and leaves the order", async () => {
    const user = await renderGuide();
    await user.click(method("더보기 메뉴"));
    await user.click(screen.getByRole("button", { name: "늦은 버스 더보기" }));
    const menu = within(screen.getByRole("menu"));
    expect(menu.queryByRole("menuitem", { name: "맨 위로" })).not.toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "늦은 버스 더보기" })).toHaveFocus();
    expect(songs()[0]).toBe("늦은 버스");
  });

  it("takes a song out from its menu and puts it back with undo", async () => {
    const user = await renderGuide();
    await user.click(method("더보기 메뉴"));
    expect(screen.getByText(/6곡 · 22분/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "창문 너머 더보기" }));
    await user.click(screen.getByRole("menuitem", { name: "재생목록에서 빼기" }));
    expect(songs()).not.toContain("창문 너머");
    expect(screen.getByText(/5곡 · 18분/)).toBeVisible();
    expect(screen.getByRole("button", { name: "여름 골목 더보기" })).toHaveFocus();
    expect(status()).toHaveTextContent("‘창문 너머’ 곡을 뺐어요.");
    await user.click(screen.getByRole("button", { name: "되돌리기" }));
    expect(songs()[2]).toBe("창문 너머");
    expect(screen.getByRole("button", { name: "창문 너머 더보기" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "되돌리기" })).not.toBeInTheDocument();
  });

  it("drops the undo once the removed song is added back", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "한강 산책 빼기" }));
    await user.click(screen.getByRole("button", { name: "곡 추가" }));
    const sheet = within(screen.getByRole("dialog", { name: "곡 추가" }));
    await user.click(sheet.getByRole("button", { name: "한강 산책 추가" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "되돌리기" })).not.toBeInTheDocument();
    expect(songs().filter((song) => song === "한강 산책")).toHaveLength(1);
  });

  it("plays the song on top", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "재생" }));
    expect(screen.getByRole("button", { name: "일시정지" })).toBeVisible();
    expect(screen.getByText("재생 중")).toBeVisible();
    const rows = within(screen.getByRole("list", { name: "퇴근길" })).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("재생 중 · 소란한 오후 · 3:34");
    expect(rows[1]).not.toHaveTextContent("재생 중");
  });

  it("takes a song out with its remove button under the drag and button methods", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "한강 산책 빼기" }));
    expect(songs()).not.toContain("한강 산책");
    expect(screen.getByRole("button", { name: "창문 너머 빼기" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "되돌리기" }));
    expect(songs()[1]).toBe("한강 산책");
    expect(screen.getByRole("button", { name: "한강 산책 빼기" })).toHaveFocus();
    await user.click(method("위아래 버튼"));
    expect(screen.getByRole("button", { name: "늦은 버스 빼기" })).toBeVisible();
  });

  it("adds songs that are not in the playlist yet", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "곡 추가" }));
    const sheet = within(screen.getByRole("dialog", { name: "곡 추가" }));
    await user.click(sheet.getByRole("button", { name: "을지로 네온 추가" }));
    expect(sheet.queryByRole("button", { name: "을지로 네온 추가" })).not.toBeInTheDocument();
    expect(status()).toHaveTextContent("‘을지로 네온’ 곡을 맨 아래에 넣었어요.");
    await waitFor(() =>
      expect(sheet.getByRole("button", { name: "비 오는 서촌 추가" })).toHaveFocus(),
    );
    await user.keyboard("{Escape}");
    expect(songs().at(-1)).toBe("을지로 네온");
    expect(screen.getByRole("button", { name: "곡 추가" })).toHaveFocus();
  });

  it("plays on through the song and into the next", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = await renderGuide();
      await user.click(screen.getByRole("button", { name: "재생" }));
      await act(() => vi.advanceTimersByTimeAsync(10_000));
      expect(screen.getByRole("progressbar", { name: "재생 위치" })).toHaveAttribute(
        "aria-valuetext",
        "0:10 / 3:34",
      );
      await user.click(screen.getByRole("button", { name: "일시정지" }));
      expect(screen.getByText("일시정지됨")).toBeVisible();
      await user.click(screen.getByRole("button", { name: "재생" }));
      await act(() => vi.advanceTimersByTimeAsync(205_000));
      const rows = within(screen.getByRole("list", { name: "퇴근길" })).getAllByRole("listitem");
      expect(rows[1]).toHaveTextContent("재생 중");
    } finally {
      vi.useRealTimers();
    }
  });

  it("moves on to the next song when the one playing is taken out", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "재생" }));
    await user.click(screen.getByRole("button", { name: "늦은 버스 빼기" }));
    const rows = within(screen.getByRole("list", { name: "퇴근길" })).getAllByRole("listitem");
    expect(rows[0]).toHaveTextContent("한강 산책");
    expect(rows[0]).toHaveTextContent("재생 중");
  });

  it("keeps moving the lifted song when another handle has the focus", async () => {
    const user = await renderGuide();
    screen.getByRole("button", { name: "첫눈 오는 날 순서 바꾸기" }).focus();
    await user.keyboard(" ");
    screen.getByRole("button", { name: "늦은 버스 순서 바꾸기" }).focus();
    await user.keyboard("{ArrowUp}");
    expect(songs()[0]).toBe("늦은 버스");
    expect(songs()[3]).toBe("첫눈 오는 날");
    await user.keyboard(" ");
    expect(status()).toHaveTextContent("첫눈 오는 날");
  });

  it("does not bring back a song taken out while another was lifted", async () => {
    const user = await renderGuide();
    const handle = screen.getByRole("button", { name: "첫눈 오는 날 순서 바꾸기" });
    handle.focus();
    await user.keyboard(" ");
    await user.click(screen.getByRole("button", { name: "한강 산책 빼기" }));
    handle.focus();
    await user.keyboard("{Escape}");
    expect(songs()).not.toContain("한강 산책");
  });

  it("lifts and drops a song when an assistive technology presses its handle", async () => {
    await renderGuide();
    const handle = screen.getByRole("button", { name: "첫눈 오는 날 순서 바꾸기" });
    fireEvent.click(handle, { detail: 0 });
    expect(status()).toHaveTextContent("첫눈 오는 날, 들었어요.");
    fireEvent.click(handle, { detail: 0 });
    expect(status()).toHaveTextContent(/첫눈 오는 날, \d+번째에 내려놓았어요\./);
    // A mouse click is the start of a drag, not a lift.
    fireEvent.click(handle, { detail: 1 });
    expect(status()).toHaveTextContent(/내려놓았어요/);
  });

  it("keeps a song brought back with undo while another was lifted", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "한강 산책 빼기" }));
    const handle = screen.getByRole("button", { name: "첫눈 오는 날 순서 바꾸기" });
    handle.focus();
    await user.keyboard(" ");
    await user.click(screen.getByRole("button", { name: "되돌리기" }));
    handle.focus();
    await user.keyboard("{Escape}");
    expect(songs()).toContain("한강 산책");
  });

  it("clears the success message when the demo starts over", async () => {
    const user = await renderGuide();
    await user.click(method("더보기 메뉴"));
    await user.click(screen.getByRole("button", { name: "첫눈 오는 날 더보기" }));
    await user.click(screen.getByRole("menuitem", { name: "맨 위로" }));
    expect(await screen.findByText("첫눈 오는 날이 맨 위로 올라갔어요.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "20곡" }));
    expect(screen.queryByText("첫눈 오는 날이 맨 위로 올라갔어요.")).not.toBeInTheDocument();
  });

  it("offers only Remove for the last song left, and closes the menu when Tab leaves it", async () => {
    const user = await renderGuide();
    await user.click(method("더보기 메뉴"));
    for (const name of ["늦은 버스", "한강 산책", "창문 너머", "여름 골목", "첫눈 오는 날"]) {
      await user.click(screen.getByRole("button", { name: `${name} 더보기` }));
      await user.click(screen.getByRole("menuitem", { name: "재생목록에서 빼기" }));
    }
    await user.click(screen.getByRole("button", { name: "새벽 네 시 더보기" }));
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual([
      "재생목록에서 빼기",
    ]);
    await user.tab();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("keeps Tab inside the add sheet", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "곡 추가" }));
    const sheet = screen.getByRole("dialog", { name: "곡 추가" });
    expect(screen.getByRole("button", { name: "재생" }).closest("[inert]")).not.toBeNull();
    await user.tab({ shift: true });
    expect(sheet).toContainElement(document.activeElement as HTMLElement);
    within(sheet).getAllByRole("button").at(-1)!.focus();
    await user.tab();
    expect(sheet).toContainElement(document.activeElement as HTMLElement);
  });

  it("moves the focus to adding songs when a focused undo runs out", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const user = await renderGuide();
      await user.click(screen.getByRole("button", { name: "한강 산책 빼기" }));
      screen.getByRole("button", { name: "되돌리기" }).focus();
      await act(() => vi.advanceTimersByTimeAsync(5_000));
      expect(screen.queryByRole("button", { name: "되돌리기" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "곡 추가" })).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/playlist-order"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "How should people reorder a playlist?",
    );
    expect(screen.getByRole("button", { name: "Reorder First Snow" })).toBeVisible();
  });
});
