import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeAll, describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { loadCatalogText } from "@/entities/pattern/i18n/catalogText";
import { COMPARE_STORAGE_KEY } from "@/features/compare-patterns/model/compareSelection";
import { compareSelectionStore } from "@/features/compare-patterns/model/useCompareSelection";
import { LocaleProvider, type Locale } from "@/shared/i18n/locale";

function renderIn(locale: Locale, path: string) {
  const router = createMemoryRouter(routes, {
    basename: locale === "en" ? "/en" : "/",
    initialEntries: [locale === "en" ? `/en${path}` : path],
  });
  render(
    <LocaleProvider locale={locale}>
      <RouterProvider router={router} />
    </LocaleProvider>,
  );
  return router;
}

function headingsIn(region: HTMLElement) {
  return within(region)
    .getAllByRole("heading", { level: 3 })
    .map((heading) => heading.textContent);
}

function chosenLinks() {
  return within(screen.getByRole("list", { name: "고른 패턴" }))
    .getAllByRole("link")
    .map((link) => link.getAttribute("href"));
}

beforeAll(() => {
  Element.prototype.scrollIntoView ??= () => {};
  return loadCatalogText("en");
});

afterEach(() => {
  window.sessionStorage.clear();
  compareSelectionStore.reload();
});

describe("comparing chosen patterns side by side", () => {
  it("shows the patterns from the address in order, on the same aspects", async () => {
    renderIn("ko", "/side-by-side?patterns=bottom-sheet,modal-dialog,drawer");
    expect(screen.getByRole("heading", { level: 1, name: "패턴 직접 비교" })).toBeInTheDocument();
    expect(chosenLinks()).toEqual([
      "/patterns/bottom-sheet",
      "/patterns/modal-dialog",
      "/patterns/drawer",
    ]);
    const aspects = [
      "설명",
      "미리보기",
      "When to use",
      "When not to use",
      "Accessibility",
      "구현 코드",
    ];
    expect(screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent)).toEqual(
      expect.arrayContaining(aspects),
    );
    for (const aspect of aspects) {
      expect(headingsIn(screen.getByRole("region", { name: aspect }))).toEqual([
        "바텀시트",
        "모달 다이얼로그",
        "드로어",
      ]);
    }
    const whenToUse = within(screen.getByRole("region", { name: "When to use" }));
    expect(await whenToUse.findAllByRole("listitem")).not.toHaveLength(0);
    const code = within(screen.getByRole("region", { name: "구현 코드" }));
    expect(
      code.getAllByRole("link", { name: "코드 보기" }).map((l) => l.getAttribute("href")),
    ).toEqual([
      "/patterns/bottom-sheet#implementation",
      "/patterns/modal-dialog#implementation",
      "/patterns/drawer#implementation",
    ]);
  });

  it("drops unknown, repeated and extra patterns from the address and says so", () => {
    const router = renderIn(
      "ko",
      "/side-by-side?patterns=modal-dialog,nope,modal-dialog,drawer,bottom-sheet,toast",
    );
    expect(router.state.location.search).toBe("?patterns=modal-dialog,drawer,bottom-sheet");
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("찾을 수 없는 패턴 1개를 뺐어요.");
    expect(status).toHaveTextContent("같은 패턴은 한 번만 넣었어요.");
    expect(status).toHaveTextContent("3개까지 비교할 수 있어서 뒤의 1개를 뺐어요.");
    expect(chosenLinks()).toEqual([
      "/patterns/modal-dialog",
      "/patterns/drawer",
      "/patterns/bottom-sheet",
    ]);
  });

  it("adds, removes and clears patterns from the keyboard, keeping the address in step", async () => {
    const user = userEvent.setup();
    const router = renderIn("ko", "/side-by-side?patterns=modal-dialog");
    expect(screen.getByText("1개 더 고르면 비교할 수 있어요.")).toBeInTheDocument();
    const select = screen.getByRole("combobox", { name: "비교할 패턴 추가" });
    // A pattern already chosen is not offered again.
    expect(within(select).queryByRole("option", { name: "모달 다이얼로그" })).toBeNull();

    select.focus();
    await user.selectOptions(select, "drawer");
    expect(router.state.location.search).toBe("?patterns=modal-dialog,drawer");
    await user.selectOptions(select, "bottom-sheet");
    expect(router.state.location.search).toBe("?patterns=modal-dialog,drawer,bottom-sheet");
    expect(select).toBeDisabled();
    expect(screen.getByText("3개까지 비교할 수 있어요.")).toBeInTheDocument();

    screen.getByRole("button", { name: "드로어 빼기" }).focus();
    await user.keyboard("{Enter}");
    expect(router.state.location.search).toBe("?patterns=modal-dialog,bottom-sheet");
    expect(select).toBeEnabled();

    await user.click(screen.getByRole("button", { name: "모두 지우기" }));
    expect(router.state.location.search).toBe("");
    expect(
      screen.getByText(
        "비교할 패턴을 2~3개 고르세요. 카탈로그 카드나 패턴 페이지의 비교 버튼으로도 담을 수 있어요.",
      ),
    ).toBeInTheDocument();
    expect(screen.queryByRole("list", { name: "고른 패턴" })).toBeNull();
  });

  it("removes the last pattern for good, even with picks remembered from browsing", async () => {
    const user = userEvent.setup();
    const router = renderIn("ko", "/side-by-side?patterns=modal-dialog");
    await user.click(screen.getByRole("button", { name: "모달 다이얼로그 빼기" }));
    expect(router.state.location.search).toBe("");
    expect(screen.queryByRole("list", { name: "고른 패턴" })).toBeNull();
    expect(compareSelectionStore.getSnapshot()).toEqual([]);
  });

  it("points concept entries, which have no code, to their page", () => {
    renderIn("ko", "/side-by-side?patterns=chunky,modal-dialog");
    const code = within(screen.getByRole("region", { name: "구현 코드" }));
    expect(code.getByText("구현 코드 없이 개념을 보여 주는 항목이에요.")).toBeInTheDocument();
    expect(code.getByRole("link", { name: "패턴 페이지 보기" })).toHaveAttribute(
      "href",
      "/concepts/chunky",
    );
    expect(code.getByRole("link", { name: "코드 보기" })).toHaveAttribute(
      "href",
      "/patterns/modal-dialog#implementation",
    );
  });

  it("picks patterns on cards and pattern pages, then opens them from the tray", async () => {
    const user = userEvent.setup();
    const router = renderIn("ko", "/?q=%ED%86%A0%EC%8A%A4%ED%8A%B8");
    const toggle = screen.getByRole("button", { name: "토스트 비교에 담기" });
    expect(screen.getByRole("link", { name: /^토스트 Toast/ }).contains(toggle)).toBe(false);
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    const tray = within(screen.getByRole("region", { name: /비교할 패턴/ }));
    expect(tray.getByText("토스트")).toBeInTheDocument();
    expect(tray.getByText("1개 더 고르면 비교할 수 있어요.")).toBeInTheDocument();

    await act(() => router.navigate("/patterns/drawer"));
    await user.click(await screen.findByRole("button", { name: "비교에 담기" }));
    const compare = within(screen.getByRole("region", { name: /비교할 패턴/ })).getByRole("link", {
      name: "비교하기",
    });
    expect(compare).toHaveAttribute("href", "/side-by-side?patterns=toast,drawer");
    await user.click(compare);
    expect(chosenLinks()).toEqual(["/patterns/toast", "/patterns/drawer"]);
    // The tray stays out of the way on the comparison itself.
    expect(screen.queryByRole("region", { name: /비교할 패턴/ })).toBeNull();

    await act(() => router.navigate("/side-by-side/?patterns=toast,drawer"));
    expect(screen.queryByRole("region", { name: /비교할 패턴/ })).toBeNull();

    // Opening the page without picks in the address shows the ones picked while browsing.
    await act(() => router.navigate("/side-by-side"));
    expect(router.state.location.search).toBe("?patterns=toast,drawer");
  });

  it("stops at three picks and says why a fourth does nothing", async () => {
    const user = userEvent.setup();
    window.sessionStorage.setItem(
      COMPARE_STORAGE_KEY,
      JSON.stringify(["modal-dialog", "drawer", "bottom-sheet"]),
    );
    compareSelectionStore.reload();
    renderIn("ko", "/?q=%ED%86%A0%EC%8A%A4%ED%8A%B8");
    const toggle = screen.getByRole("button", { name: "토스트 비교에 담기" });
    expect(toggle).toHaveAttribute("aria-disabled", "true");
    expect(toggle).toHaveAttribute("title", "3개까지 비교할 수 있어요.");
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    const tray = within(screen.getByRole("region", { name: /비교할 패턴/ }));
    expect(tray.getByRole("link", { name: "비교하기" })).toHaveAttribute(
      "href",
      "/side-by-side?patterns=modal-dialog,drawer,bottom-sheet",
    );
    await user.click(tray.getByRole("button", { name: "드로어 빼기" }));
    expect(toggle).not.toHaveAttribute("aria-disabled");
  });

  it("shows English names, aspects and addresses on English pages", () => {
    renderIn("en", "/side-by-side?patterns=modal-dialog,drawer");
    expect(screen.getByRole("heading", { level: 1, name: "Compare patterns" })).toBeInTheDocument();
    const chosen = within(screen.getByRole("list", { name: "Chosen patterns" }));
    expect(chosen.getAllByRole("link").map((link) => link.getAttribute("href"))).toEqual([
      "/en/patterns/modal-dialog",
      "/en/patterns/drawer",
    ]);
    expect(chosen.getByRole("button", { name: "Remove Drawer" })).toBeInTheDocument();
    expect(headingsIn(screen.getByRole("region", { name: "Description" }))).toEqual([
      "Modal Dialog",
      "Drawer",
    ]);
    expect(screen.getByRole("region", { name: "Code" })).toBeInTheDocument();
  });

  it("says how many patterns past the third were removed, in English", () => {
    renderIn("en", "/side-by-side?patterns=modal-dialog,drawer,toast,tabs");
    expect(
      screen.getByText("Up to three patterns fit, so the last 1 pattern was removed."),
    ).toBeInTheDocument();
  });
});

describe("comparison guides next to the side-by-side comparison", () => {
  it("keeps the guide index and links it to choosing patterns freely", () => {
    renderIn("ko", "/compare");
    expect(screen.getByRole("link", { name: "원하는 패턴을 골라 직접 비교하기" })).toHaveAttribute(
      "href",
      "/side-by-side",
    );
  });

  it("keeps a written guide at its address and opens its two patterns side by side", async () => {
    const router = renderIn("ko", "/compare/modal-dialog-bottom-sheet");
    expect(router.state.location.pathname).toBe("/compare/modal-dialog-bottom-sheet");
    const summary = within(await screen.findByRole("region", { name: "정리" }));
    expect(summary.getByRole("link", { name: "두 패턴 직접 비교하기" })).toHaveAttribute(
      "href",
      "/side-by-side?patterns=modal-dialog,bottom-sheet",
    );
  });
});
