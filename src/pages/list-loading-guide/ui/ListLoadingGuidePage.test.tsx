import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";
import { GUIDES } from "@/widgets/situation-guide/model/guides";

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  render(<RouterProvider router={router} />);
  return userEvent.setup();
}

async function renderGuide() {
  const user = renderAt("/guides/keyboard-search");
  await screen.findByRole("heading", { level: 1 });
  return user;
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const results = () => screen.getByRole("region", { name: "검색 결과" });
const firstProduct = () => within(results()).getAllByRole("listitem")[0]!;

// jsdom has no layout: every scroll counts as reaching the end of the results.
describe("keyboard search guide", () => {
  it("comes back to the same page after a product", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "검색 결과의 다음 상품을 어떻게 보여 줄까?",
    );
    await user.click(screen.getByRole("button", { name: "2쪽" }));
    expect(firstProduct()).toHaveTextContent(
      "저소음 무선 키보드10%정가 71,000원63,900원별점 4.9 · 리뷰 1,818개내일 도착",
    );
    await user.click(within(firstProduct()).getAllByRole("button")[0]!);
    const heading = screen.getByRole("heading", { level: 2, name: "저소음 무선 키보드" });
    expect(heading).toBeVisible();
    // The pressed card is gone, so the product page takes the focus, and gives it back after.
    await waitFor(() => expect(heading).toHaveFocus());
    await user.click(screen.getByRole("button", { name: /검색 결과로/ }));
    await waitFor(() => expect(within(firstProduct()).getAllByRole("button")[0]).toHaveFocus());
    expect(screen.getByRole("button", { name: "2쪽" })).toHaveAttribute("aria-current", "page");
    expect(firstProduct()).toHaveTextContent(
      "저소음 무선 키보드10%정가 71,000원63,900원별점 4.9 · 리뷰 1,818개내일 도착",
    );
  });

  it("starts load more over from the first 12 after a product", async () => {
    const user = await renderGuide();
    await user.click(method("더 보기"));
    await user.click(screen.getByRole("button", { name: "더 보기 (12/24)" }));
    expect(within(results()).getAllByRole("listitem")).toHaveLength(24);
    await user.click(screen.getByRole("button", { name: "반품·교환 안내" }));
    expect(await screen.findByText("반품·교환 안내 페이지를 열었어요.")).toBeVisible();
    await user.click(within(firstProduct()).getAllByRole("button")[0]!);
    await user.click(screen.getByRole("button", { name: "수량 늘리기" }));
    await user.click(screen.getByRole("button", { name: "장바구니 담기" }));
    expect(await screen.findByText("저소음 무선 키보드 2개를 장바구니에 담았어요.")).toBeVisible();
    expect(screen.getByRole("img", { name: "장바구니 2개" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: /검색 결과로/ }));
    expect(within(results()).getAllByRole("listitem")).toHaveLength(12);
    expect(screen.getByRole("button", { name: "더 보기 (12/24)" })).toBeVisible();

    // A product past the first 12 is not there after coming back, so the results take the focus.
    await user.click(screen.getByRole("button", { name: "더 보기 (12/24)" }));
    await user.click(
      within(within(results()).getAllByRole("listitem")[12]!).getAllByRole("button")[0]!,
    );
    await user.click(screen.getByRole("button", { name: /검색 결과로/ }));
    await waitFor(() => expect(results()).toHaveFocus());
  });

  it("sorts the results and starts them over from the top", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "2쪽" }));
    await user.selectOptions(screen.getByRole("combobox", { name: "정렬" }), "낮은가격순");
    expect(screen.getByRole("button", { name: "1쪽" })).toHaveAttribute("aria-current", "page");
    expect(firstProduct()).toHaveTextContent("19,900원");
    await user.selectOptions(screen.getByRole("combobox", { name: "정렬" }), "리뷰 많은순");
    expect(firstProduct()).toHaveTextContent("리뷰 2,");
  });

  it("filters to products that arrive tomorrow and saves one to the wishlist", async () => {
    const user = await renderGuide();
    expect(screen.getByText("검색 결과 24개")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "2쪽" }));
    await user.click(screen.getByRole("button", { name: "내일 도착만" }));
    expect(screen.getByRole("button", { name: "내일 도착만" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("검색 결과 16개")).toBeVisible();
    expect(screen.getByRole("button", { name: "1쪽" })).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("button", { name: "3쪽" })).not.toBeInTheDocument();
    await user.click(within(firstProduct()).getAllByRole("button")[0]!);
    await user.click(screen.getByRole("button", { name: "찜하기" }));
    expect(screen.getByRole("button", { name: "찜하기" })).toHaveAttribute("aria-pressed", "true");
    expect(await screen.findByText("찜 목록에 담았어요.")).toBeVisible();
  });

  it("searches the products, combines quick filters and says when nothing matches", async () => {
    const user = await renderGuide();
    const search = screen.getByRole("searchbox", { name: "검색어" });
    await user.clear(search);
    await user.type(search, "기계식{Enter}");
    expect(screen.getByText("검색 결과 8개")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "할인 중" }));
    await user.click(screen.getByRole("button", { name: "별점 4.5 이상" }));
    expect(within(results()).getAllByRole("listitem").length).toBeGreaterThan(0);
    await user.clear(search);
    await user.type(search, "마우스패드{Enter}");
    expect(screen.getByText("‘마우스패드’에 맞는 상품이 없어요")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "검색어와 필터 지우기" }));
    expect(search).toHaveValue("키보드");
    expect(screen.getByText("검색 결과 24개")).toBeVisible();
    // Spaces around the first search do not change what it finds.
    await user.type(search, " {Enter}");
    expect(screen.getByText("검색 결과 24개")).toBeVisible();
  });

  it("saves a product to the wishlist from its card", async () => {
    const user = await renderGuide();
    const heart = within(firstProduct()).getByRole("button", { name: "저소음 무선 키보드 찜하기" });
    await user.click(heart);
    expect(heart).toHaveAttribute("aria-pressed", "true");
    expect(await screen.findByText("찜 목록에 담았어요.")).toBeVisible();
    await user.click(within(firstProduct()).getAllByRole("button")[0]!);
    expect(screen.getByRole("button", { name: "찜하기" })).toHaveAttribute("aria-pressed", "true");
  });

  it("lays the product cards out as a list, big photos or small photos", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("button", { name: "사진 크게 보기" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "사진 작게 보기" }));
    expect(firstProduct()).toHaveTextContent("저소음 무선 키보드10%정가 53,200원47,900원");
    expect(firstProduct()).not.toHaveTextContent("별점");
    await user.click(screen.getByRole("button", { name: "목록으로 보기" }));
    expect(firstProduct()).toHaveTextContent("별점 4.5 · 리뷰 174개내일 도착");
    await user.click(within(firstProduct()).getAllByRole("button")[0]!);
    await user.click(screen.getByRole("button", { name: /검색 결과로/ }));
    expect(screen.getByRole("button", { name: "목록으로 보기" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("suggests a card layout for what shoppers go by", async () => {
    const user = await renderGuide();
    expect(choice().getByText("보기 방식").parentElement).toHaveTextContent(
      "보기 방식 목록으로 보기 가격, 할인, 리뷰, 도착일이 한 줄에 놓여",
    );
    await user.click(screen.getByRole("button", { name: "디자인" }));
    expect(choice().getByText("보기 방식").parentElement).toHaveTextContent(
      "보기 방식 사진 크게 보기",
    );
    await user.click(screen.getByRole("button", { name: "많이 훑기" }));
    expect(choice().getByText("보기 방식").parentElement).toHaveTextContent(
      "보기 방식 사진 작게 보기",
    );
    expect(screen.getByText("여러 상품을 빠르게 훑어봄")).toBeInTheDocument();
  });

  it("shows the footer below infinite scroll only once every product has loaded", async () => {
    const user = await renderGuide();
    await user.click(method("무한 스크롤"));
    expect(screen.queryByRole("button", { name: "고객센터" })).not.toBeInTheDocument();
    expect(screen.getByText("상품을 더 불러오는 중")).toBeVisible();
    fireEvent.scroll(results());
    expect(within(results()).getAllByRole("listitem")).toHaveLength(24);
    expect(screen.getByRole("button", { name: "고객센터" })).toBeVisible();
  });

  it("loads the next batch when the products fit without scrolling", async () => {
    const user = await renderGuide();
    // Pretend a tall list region that the first products do not fill.
    const tall = vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(800);
    const short = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(600);
    try {
      await user.click(method("무한 스크롤"));
      expect(within(results()).getAllByRole("listitem")).toHaveLength(24);
    } finally {
      tall.mockRestore();
      short.mockRestore();
    }
  });

  it("loads the next batch when a resize leaves the products without overflow", async () => {
    const watched = new Map<Element, () => void>();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private readonly callback: () => void) {}
        observe(target: Element) {
          watched.set(target, this.callback);
        }
        disconnect() {}
      },
    );
    try {
      const user = await renderGuide();
      await user.click(method("무한 스크롤"));
      expect(within(results()).getAllByRole("listitem")).toHaveLength(12);
      // A wider window puts the cards in more columns, so they no longer fill the list.
      const tall = vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(800);
      const short = vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockReturnValue(600);
      try {
        // Only the product list changes size; it is watched itself.
        const list = within(results()).getAllByRole("listitem")[0]!.parentElement!;
        expect(watched.has(list)).toBe(true);
        act(() => watched.get(list)!());
        expect(within(results()).getAllByRole("listitem")).toHaveLength(24);
      } finally {
        tall.mockRestore();
        short.mockRestore();
      }
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("recommends a method from the result count, the footer and coming back", async () => {
    const user = await renderGuide();
    expect(choice().getByText("더 보기", { selector: "p" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "300개" }));
    expect(choice().getByText("무한 스크롤", { selector: "p" })).toBeVisible();
    await user.click(screen.getByLabelText("바닥글 자주 씀"));
    expect(choice().getByText("더 보기", { selector: "p" })).toBeVisible();
    await user.click(screen.getByLabelText("상세 보고 돌아옴"));
    expect(choice().getByText("페이지 번호", { selector: "p" })).toBeVisible();
    expect(
      choice().getByText(
        "더 보기와 무한 스크롤도 불러온 개수와 스크롤 위치를 기억해 두면 이 차이가 줄어요.",
      ),
    ).toBeVisible();
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/keyboard-search"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "How should search results show the next products?",
    );
    expect(screen.getByRole("button", { name: "Page 2" })).toBeVisible();
  });

  it("lists every flow under the flows tab by what people do", async () => {
    renderAt("/guides");
    expect(await screen.findAllByRole("list", { name: "흐름" })).toHaveLength(GUIDES.length);
    for (const name of [
      "운동화 상세에서 주문까지",
      "회원가입하기",
      "공유오피스 앱 로그인",
      "호텔 객실 예약하기",
      "친구에게 송금하기",
      "중고 물건 팔기",
      "알림 설정 바꾸기",
      "가계부 앱 처음 쓰기",
      "원룸 매물 찾기",
      "재생목록 순서 바꾸기",
      "프로모션 메일 정리하기",
      "키보드 검색해서 고르기",
    ]) {
      // The side index lists the flows too; the cards have their own list.
      expect(
        within(screen.getByRole("list", { name: "사용 흐름" })).getByRole("link", {
          name: new RegExp(`^${name}`),
        }),
      ).toBeVisible();
    }
  });
});
