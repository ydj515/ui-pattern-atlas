import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { routes } from "@/app/router/routes";
import { loadCatalogText } from "@/entities/pattern/i18n/catalogText";
import { matchedPhrases } from "@/pages/problem-finder/ui/ProblemFinderPage";
import { buildMcpCatalog } from "@/server/mcp/buildCatalog";
import type { McpCatalog } from "@/server/mcp/catalogSchema";
import { handleRecommendRequest } from "@/server/mcp/recommendApi";
import { RECOMMEND_API_PATH } from "@/shared/api/recommendations";
import { LocaleProvider, type Locale } from "@/shared/i18n/locale";

const ORIGIN = "http://localhost:3000";

let catalog: McpCatalog;

beforeAll(async () => {
  Element.prototype.scrollIntoView ??= () => {};
  await loadCatalogText("en");
  catalog = await buildMcpCatalog();
}, 60_000);

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Answers the page's requests with the real endpoint, as the Pages Function would. */
function serveRecommendations() {
  const requests: unknown[] = [];
  const fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input), ORIGIN);
    expect(url.pathname).toBe(RECOMMEND_API_PATH);
    expect(url.search).toBe("");
    requests.push(JSON.parse(String(init?.body)));
    return handleRecommendRequest(new Request(url, init), {
      loadCatalog: () => Promise.resolve(catalog),
    });
  });
  vi.stubGlobal("fetch", fetch);
  return { fetch, requests };
}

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

function candidates() {
  return screen.findAllByRole("article", {}, { timeout: 10_000 });
}

describe("problem finder", () => {
  it("finds components and UX principles for a problem, with when to use and when not to", async () => {
    const { requests } = serveRecommendations();
    const user = userEvent.setup();
    const router = renderIn("ko", "/problems");
    expect(
      await screen.findByRole("heading", { level: 1, name: "문제로 패턴 찾기" }),
    ).toBeVisible();

    await user.type(
      screen.getByRole("textbox", { name: "어떤 문제가 있나요?" }),
      "회원가입 화면에 입력할 내용이 너무 많아서 중간에 이탈해요",
    );
    await user.click(screen.getByRole("button", { name: "후보 찾기" }));

    const cards = await candidates();
    expect(new URLSearchParams(router.state.location.search).get("q")).toBe(
      "회원가입 화면에 입력할 내용이 너무 많아서 중간에 이탈해요",
    );
    expect(requests).toEqual([
      {
        problem: "회원가입 화면에 입력할 내용이 너무 많아서 중간에 이탈해요",
        language: "ko",
        limit: 6,
      },
    ]);
    expect(screen.getByRole("heading", { level: 2, name: "검토할 후보 6개" })).toBeVisible();
    expect(screen.getByText(/화면에 맞는 정도가 아니에요/)).toBeVisible();

    const names = cards.map((card) => within(card).getByRole("heading", { level: 3 }).textContent);
    expect(names.slice(0, 3)).toEqual(expect.arrayContaining(["단계형 폼", "점진적 공개"]));

    const multiStep = cards.find((card) => within(card).queryByRole("link", { name: "단계형 폼" }));
    expect(multiStep).toBeDefined();
    const card = within(multiStep as HTMLElement);
    expect(card.getByText("Multi-step Form")).toBeVisible();
    expect(card.getByText("구현 코드 포함")).toBeVisible();
    expect(card.getByText(/^찾은 근거: .*입력할 내용이/)).toBeVisible();
    expect(card.getByRole("heading", { name: "이럴 때 쓰세요" })).toBeVisible();
    expect(card.getByRole("heading", { name: "이럴 때는 피하세요" })).toBeVisible();
    expect(card.getByRole("link", { name: "단계형 폼" })).toHaveAttribute(
      "href",
      "/patterns/multi-step-form",
    );

    const principle = cards.find((card) => within(card).queryByText("UX 원칙"));
    expect(principle).toBeDefined();
    expect(within(principle as HTMLElement).getByText("구현 코드 없음")).toBeVisible();

    // The user flow guide for sign-up errors, with its rules.
    const guides = screen.getByRole("region", { name: "사용 흐름 가이드" });
    expect(within(guides).getByRole("link", { name: /회원가입 폼의 오류/ })).toHaveAttribute(
      "href",
      "/guides/running-club-signup",
    );
    expect(within(guides).getAllByText("칸을 벗어날 때").length).toBeGreaterThan(0);
    expect(screen.getByRole("region", { name: "고르기 전에 정할 것" })).toBeVisible();
  });

  it("shows a candidate whose when-not-to-use is the very problem, so the conflict is visible", async () => {
    serveRecommendations();
    renderIn("ko", `/problems?q=${encodeURIComponent("모바일에서 문의 버튼이 입력창을 가려")}`);
    const cards = await candidates();
    const sticky = cards.find((card) =>
      within(card).queryByRole("link", { name: "하단 고정 버튼" }),
    );
    expect(sticky).toBeDefined();
    const avoid = within(sticky as HTMLElement)
      .getByRole("heading", { name: "이럴 때는 피하세요" })
      .closest("div") as HTMLElement;
    expect(within(avoid).getByText(/키보드가 올라올 때/)).toBeVisible();
  });

  it("links comparisons between candidates to their pages", async () => {
    serveRecommendations();
    renderIn(
      "ko",
      `/problems?q=${encodeURIComponent("토스트와 스낵바 중에 뭘 써야 할지 모르겠어")}`,
    );
    await candidates();
    const comparisons = await screen.findByRole("region", { name: "비슷한 후보 비교" });
    const link = within(comparisons).getAllByRole("link")[0];
    expect(link?.getAttribute("href")).toMatch(/^\/compare\//);
  });

  it("works in English with English pages and copy", async () => {
    const { requests } = serveRecommendations();
    const user = userEvent.setup();
    const router = renderIn("en", "/problems");
    await user.click(
      await screen.findByRole("button", {
        name: "Too many fields on the sign-up form, so people quit halfway",
      }),
    );
    const cards = await candidates();
    expect(requests).toEqual([
      {
        problem: "Too many fields on the sign-up form, so people quit halfway",
        language: "en",
        limit: 6,
      },
    ]);
    expect(
      screen.getByRole("heading", { level: 2, name: "6 candidates to consider" }),
    ).toBeVisible();
    const multiStep = cards.find((card) =>
      within(card).queryByRole("link", { name: "Multi-step Form" }),
    );
    expect(multiStep).toBeDefined();
    expect(within(multiStep as HTMLElement).getByText(/^Found by: .*many fields/)).toBeVisible();

    await user.click(
      within(multiStep as HTMLElement).getByRole("link", { name: "Multi-step Form" }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe("/en/patterns/multi-step-form"),
    );
  });

  it("says when nothing matched and how to say the problem more precisely", async () => {
    serveRecommendations();
    renderIn("en", "/problems?q=zxqv%20wplk");
    expect(
      await screen.findByRole("heading", { name: "No pattern matched." }, { timeout: 10_000 }),
    ).toBeVisible();
    expect(screen.getByText(/Say which screen it is/)).toBeVisible();
    expect(screen.getByRole("link", { name: "Browse the catalog instead" })).toHaveAttribute(
      "href",
      "/en",
    );
  });

  it("marks loose candidates when no word names a pattern or a product area", async () => {
    serveRecommendations();
    renderIn("en", "/problems?q=make%20my%20website%20better");
    await candidates();
    expect(screen.getByRole("note")).toHaveTextContent(/these candidates are loose/);
  });

  it("offers to try again when the server cannot be reached", async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new TypeError("Failed to fetch"));
    vi.stubGlobal("fetch", fetch);
    const user = userEvent.setup();
    renderIn("ko", `/problems?q=${encodeURIComponent("토스트")}`);
    expect(await screen.findByRole("alert")).toHaveTextContent("후보를 불러오지 못했어요");

    const { requests } = serveRecommendations();
    await user.click(screen.getByRole("button", { name: "다시 시도" }));
    await candidates();
    expect(requests).toHaveLength(1);
  });

  it("is linked from the catalog under the search field", async () => {
    serveRecommendations();
    const user = userEvent.setup();
    const router = renderIn("ko", "/");
    await user.click(await screen.findByRole("link", { name: "패턴 이름을 모른다면 문제로 찾기" }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/problems"));
  });

  it("takes over a catalog search that found nothing, without retyping it", async () => {
    const { requests } = serveRecommendations();
    const user = userEvent.setup();
    const problem = "회원가입 화면에 입력할 내용이 너무 많아서 중간에 이탈해요";
    const router = renderIn("ko", `/?q=${encodeURIComponent(problem)}`);
    expect(await screen.findByText(`'${problem}'에 맞는 패턴이 없어요`)).toBeVisible();

    await user.click(screen.getByRole("link", { name: `문제로 찾기에서 '${problem}' 찾아보기` }));
    await waitFor(() => expect(router.state.location.pathname).toBe("/problems"));
    expect(await screen.findByRole("textbox", { name: "어떤 문제가 있나요?" })).toHaveValue(
      problem,
    );
    await candidates();
    expect(requests).toEqual([{ problem, language: "ko", limit: 6 }]);
  });

  it("links an empty English catalog search to the English problem finder", async () => {
    renderIn("en", "/?q=zxqv%20wplk");
    expect(
      await screen.findByRole("link", { name: "Try 'zxqv wplk' in Find patterns by problem" }),
    ).toHaveAttribute("href", "/en/problems?q=zxqv+wplk");
  });

  it.each([
    ["a search that found patterns", `/?q=${encodeURIComponent("모달")}`],
    ["an empty search inside one topic", `/?category=ui-comparison&q=zxqv`],
    ["an empty search among patterns with code", "/?code=1&q=zxqv"],
  ])("does not offer to take over %s", async (_case, path) => {
    renderIn("ko", path);
    await screen.findByRole("searchbox", { name: "UI 패턴 검색" });
    expect(screen.queryByRole("link", { name: /^문제로 찾기에서/ })).not.toBeInTheDocument();
  });
});

describe("matchedPhrases", () => {
  it("shows joined pairs with the user's spacing and does not repeat their words", () => {
    expect(
      matchedPhrases("회원가입 화면에 입력할 내용이 너무 많아서", [
        "입력할",
        "내용이",
        "회원가입",
        "입력할내용이",
      ]),
    ).toEqual(["회원가입", "입력할 내용이"]);
  });

  it("keeps the case and hyphens as typed", () => {
    expect(matchedPhrases("The Sign-Up form", ["signup", "signupform"])).toEqual(["Sign-Up form"]);
  });

  it("falls back to the term when it is not in the problem", () => {
    expect(matchedPhrases("toast", ["snackbar"])).toEqual(["snackbar"]);
  });
});
