import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/sneaker-checkout"] });
  render(<RouterProvider router={router} />);
  return userEvent.setup();
}

const trigger = () => screen.getByRole("button", { name: /^사이즈 \(mm\)/ });
const sizeRow = (size: number) =>
  within(screen.getByRole("list", { name: "사이즈 (mm)", hidden: true })).getByRole("button", {
    name: new RegExp(`^${size}`),
  });
const lines = () => screen.queryAllByRole("spinbutton", { name: /mm 구매 수량$/ });
const status = () => screen.getByRole("status");

describe("shoe size guide", () => {
  it("shows the flow from the photos to the order and what each control gives and costs", async () => {
    renderGuide();
    const steps = await screen.findByRole("list", { name: "흐름" });
    expect(
      within(steps)
        .getAllByRole("listitem")
        .map((step) => step.textContent),
    ).toEqual(["사진 보기", "→사이즈 고르기", "→수량 정하기", "→담기 또는 구매"]);
    expect(screen.getByRole("link", { name: "사용 흐름" })).toHaveAttribute(
      "href",
      "/?category=flows",
    );
    expect(screen.getByRole("heading", { level: 3, name: "방식별 장단점" })).toBeVisible();
    expect(
      screen.getAllByRole("heading", { level: 4 }).map((heading) => heading.textContent),
    ).toEqual(["버튼형", "펼침 목록형"]);
    expect(screen.getByText(/목록을 열어야 사이즈가 보여/)).toBeVisible();
  });

  it("switches the size control in place and keeps shared conditions and chosen sizes", async () => {
    const user = renderGuide();
    const buttons = await screen.findByRole("radio", { name: "버튼형" });
    const list = screen.getByRole("radio", { name: "펼침 목록형" });
    const recommendation = within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
    expect(buttons).toBeChecked();
    expect(screen.queryByRole("button", { name: /^사이즈 \(mm\)/ })).toBeNull();
    await user.click(screen.getByRole("button", { name: /^245/ }));
    expect(status()).toHaveTextContent("245 mm 선택 · 내일 도착");
    await user.click(screen.getByLabelText("사이즈별 도착일 다름"));
    expect(recommendation.getByText("펼침 목록형", { selector: "p" })).toBeVisible();
    expect(screen.getByText("3일 뒤 도착")).toBeVisible();
    await user.click(list);
    expect(screen.queryByRole("button", { name: "245 2개 남음" })).toBeNull();
    expect(lines()).toHaveLength(1);
    await user.click(trigger());
    expect(sizeRow(240)).toHaveTextContent("240내일 도착");
    expect(sizeRow(245)).toHaveAttribute("aria-pressed", "true");
    expect(sizeRow(245)).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(sizeRow(250)).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    expect(trigger()).toHaveFocus();
    expect(lines()).toHaveLength(2);
    await user.click(list);
    await user.keyboard("{ArrowLeft}");
    expect(buttons).toBeChecked();
    expect(screen.getByRole("button", { name: "245 2개 남음" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("button", { name: "250" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByLabelText("250 mm 품절"));
    expect(screen.getByRole("button", { name: /250/ })).toBeDisabled();
    expect(lines()).toHaveLength(1);
    expect(screen.getByText("주문할 수 없게 된 사이즈를 뺐어요.")).toBeVisible();
    await user.click(list);
    await user.click(trigger());
    expect(screen.queryByRole("button", { name: /^250 \(/ })).toBeNull();
    expect(screen.getByText("250 (품절)")).toBeVisible();
    await user.keyboard("{Escape}");
    expect(trigger()).toHaveAttribute("aria-expanded", "false");
    await user.click(screen.getByLabelText("사이즈별 도착일 다름"));
    expect(recommendation.getByText("버튼형", { selector: "p" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "12개" }));
    expect(recommendation.getByText("버튼형", { selector: "p" })).toBeVisible();
    expect(recommendation.getByText(/수십 개라/)).toBeVisible();
    await user.click(trigger());
    await user.click(sizeRow(295));
    expect(lines()).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "4개" }));
    expect(lines()).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "처음부터" }));
    expect(buttons).toBeChecked();
    expect(lines()).toHaveLength(0);
    expect(screen.getByRole("button", { name: "4개" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByLabelText("250 mm 품절")).not.toBeChecked();
  });

  it("sums up what the chosen conditions change and shows fit and shipping", async () => {
    const user = renderGuide();
    const summary = () =>
      within(screen.getByRole("list", { name: "조건 요약" }))
        .getAllByRole("listitem")
        .map((item) => item.textContent);
    await screen.findByRole("list", { name: "조건 요약" });
    expect(summary()).toEqual([
      "사이즈 버튼 한 줄",
      "3개 이하로 남은 사이즈만 수량 표시",
      "모든 사이즈 내일 도착",
      "품절 사이즈 없음",
    ]);
    await user.click(screen.getByRole("button", { name: "12개" }));
    await user.click(screen.getByRole("button", { name: "전체 수량" }));
    await user.click(screen.getByLabelText("사이즈별 도착일 다름"));
    await user.click(screen.getByLabelText("250 mm 품절"));
    expect(summary()).toEqual([
      "사이즈 버튼 세 줄",
      "모든 사이즈에 남은 수량 표시",
      "끝자리가 5인 사이즈는 3일 뒤 도착",
      "250 mm 품절",
    ]);
    expect(screen.getByText("아이보리 · 무료배송")).toBeVisible();
    expect(screen.getByText("정사이즈예요")).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "펼침 목록형" }));
    expect(screen.getByText("정사이즈예요")).toBeVisible();
  });

  it("uses the same quantities for the grid, dropdown and available total", async () => {
    const user = renderGuide();
    expect(await screen.findByRole("button", { name: "245 2개 남음" })).toBeVisible();
    expect(screen.getByRole("button", { name: "240" })).toBeVisible();
    expect(screen.getByRole("button", { name: "255 3개 남음" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "전체 수량" }));
    expect(screen.getByRole("button", { name: "240 12개" })).toBeVisible();
    expect(screen.getByText("총 재고 25개")).toBeVisible();
    await user.click(screen.getByRole("checkbox", { name: "250 mm 품절" }));
    expect(screen.getByText("총 재고 17개")).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "펼침 목록형" }));
    await user.click(trigger());
    expect(sizeRow(245)).toHaveTextContent("2452개");
    expect(screen.getByText("250 (품절)")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "처음부터" }));
    expect(screen.getByRole("button", { name: "3개 이하만" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("keeps a line per chosen size, limited to its stock, and adds them up", async () => {
    const user = renderGuide();
    const amount = (size: number) =>
      screen.getByRole("spinbutton", { name: `${size} mm 구매 수량` });
    const more = (size: number) =>
      screen.getByRole("button", { name: `${size} mm 구매 수량 늘리기` });
    expect(await screen.findByText("사이즈를 고르면 도착일이 표시됩니다.")).toBeVisible();
    expect(lines()).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "250" }));
    await user.click(more(250));
    await user.click(more(250));
    expect(amount(250)).toHaveValue("3");
    await user.click(screen.getByRole("radio", { name: "펼침 목록형" }));
    await user.click(trigger());
    await user.click(sizeRow(245));
    expect(amount(245)).toHaveValue("1");
    expect(screen.getByText("최대 2개")).toHaveClass("invisible");
    await user.click(more(245));
    expect(more(245)).toBeDisabled();
    expect(screen.getByText("최대 2개")).not.toHaveClass("invisible");
    expect(screen.getByText("178,000원")).toBeVisible();
    expect(screen.getByText("총 5개")).toBeVisible();
    expect(screen.getByText("445,000원")).toBeVisible();
    await user.click(trigger());
    await user.click(sizeRow(245));
    expect(lines()).toHaveLength(1);
    expect(status()).toHaveTextContent("245 mm 선택 해제");
    await user.click(screen.getByRole("checkbox", { name: "250 mm 품절" }));
    expect(lines()).toHaveLength(0);
    expect(screen.getByText("총 0개")).toBeVisible();
    expect(screen.getByText("0원")).toBeVisible();
  });

  it("asks for a size first, counts the cart, and checks out through the order sheet", async () => {
    const user = renderGuide();
    await user.click(await screen.findByRole("button", { name: "장바구니" }));
    expect(screen.getByText("사이즈를 먼저 골라 주세요.")).toBeVisible();
    expect(status()).not.toHaveTextContent("먼저");
    expect(screen.getByRole("button", { name: "240" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "255 3개 남음" }));
    await user.click(screen.getByRole("button", { name: "240" }));
    await user.click(screen.getByRole("button", { name: "255 mm 구매 수량 늘리기" }));
    await user.click(screen.getByRole("button", { name: "장바구니" }));
    expect(screen.getByText("총 3개를 장바구니에 담았어요.")).toBeVisible();
    expect(screen.getByRole("img", { name: "장바구니 3개" })).toBeVisible();

    await user.click(screen.getByRole("button", { name: "구매하기" }));
    expect(screen.getByRole("heading", { name: "주문서" })).toHaveFocus();
    expect(screen.getByRole("heading", { name: "주문 상품 3개" })).toBeVisible();
    expect(screen.getByText("아이보리 · 255 mm · 2개")).toBeVisible();
    expect(screen.getByRole("radio", { name: "도토리 체크카드 끝자리 4821" })).toBeChecked();
    expect(screen.getByRole("combobox", { name: "할부" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "다음 카드" }));
    expect(screen.getByRole("radio", { name: "하루 신용카드 끝자리 0372" })).toBeChecked();
    await user.selectOptions(screen.getByRole("combobox", { name: "할부" }), "3개월 무이자");
    expect(screen.getByText("하루 신용카드(0372) · 3개월 무이자")).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "모아 신용카드 끝자리 9150" }));
    expect(screen.getByText("결제 금액의 1% 적립")).toBeVisible();
    await user.click(screen.getByRole("radio", { name: "계좌이체" }));
    expect(screen.getByRole("radio", { name: "계좌이체" })).toBeChecked();
    expect(screen.queryByRole("radiogroup", { name: "결제할 카드" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "상품으로 돌아가기" }));
    expect(screen.getByRole("button", { name: "255 3개 남음" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "구매하기" }));
    await user.click(screen.getByRole("button", { name: "267,000원 결제하기" }));
    expect(screen.getByRole("button", { name: "결제하는 중" })).toBeDisabled();
    expect(
      await screen.findByRole("heading", { name: "주문이 완료됐어요" }, { timeout: 3000 }),
    ).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "쇼핑 계속하기" }));
    expect(screen.getByText("총 0개")).toBeVisible();

    await user.click(screen.getByRole("radio", { name: "펼침 목록형" }));
    await user.click(screen.getByRole("button", { name: "구매하기" }));
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    expect(sizeRow(240)).toHaveFocus();
  });

  it("adds a new card from the order sheet and pays with it", async () => {
    const user = renderGuide();
    await user.click(await screen.findByRole("button", { name: "240" }));
    await user.click(screen.getByRole("button", { name: "구매하기" }));
    await user.click(screen.getByRole("button", { name: "새 카드 등록" }));
    expect(screen.getByRole("heading", { name: "카드 등록" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(screen.getByText("카드 번호 16자리를 입력해 주세요.")).toBeVisible();
    expect(screen.getByRole("textbox", { name: "카드 번호" })).toHaveFocus();
    await user.type(screen.getByRole("textbox", { name: "카드 번호" }), "1234567812345678");
    expect(screen.getByRole("textbox", { name: "카드 번호" })).toHaveValue("1234 5678 1234 5678");
    expect(screen.queryByText("카드 번호 16자리를 입력해 주세요.")).not.toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "유효기간" }), "1126");
    expect(screen.getByRole("textbox", { name: "유효기간" })).toHaveValue("11/26");
    expect(screen.getByText("유효기간이 지난 카드예요.")).toBeVisible();
    await user.clear(screen.getByRole("textbox", { name: "유효기간" }));
    await user.type(screen.getByRole("textbox", { name: "유효기간" }), "0429");
    await user.type(screen.getByRole("textbox", { name: "생년월일 6자리" }), "990101");
    await user.type(screen.getByLabelText("비밀번호 앞 2자리"), "12");
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    expect(screen.getByText("필수 약관에 동의해 주세요.")).toBeVisible();
    expect(screen.getByRole("checkbox", { name: "(필수) 카드 등록 약관" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "개인정보 수집·이용 보기" }));
    expect(screen.getByRole("dialog", { name: "개인정보 수집·이용" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "개인정보 수집·이용" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "카드 등록으로 돌아가기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "(필수) 개인정보 수집·이용" })).not.toBeChecked();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "개인정보 수집·이용 보기" })).toHaveFocus(),
    );
    await user.click(screen.getByRole("button", { name: "카드 등록 약관 보기" }));
    expect(screen.getByRole("heading", { name: "제3조 카드 정보 보관" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "동의하고 돌아가기" }));
    expect(screen.getByRole("checkbox", { name: "(필수) 카드 등록 약관" })).toBeChecked();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "카드 등록 약관 보기" })).toHaveFocus(),
    );
    expect(screen.getByRole("checkbox", { name: "전체 동의" })).toHaveProperty(
      "indeterminate",
      true,
    );
    await user.click(screen.getByRole("checkbox", { name: "전체 동의" }));
    expect(screen.getByRole("checkbox", { name: "(선택) 카드 혜택 알림 받기" })).toBeChecked();
    expect(screen.queryByText("필수 약관에 동의해 주세요.")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "등록하기" }));
    const added = screen.getByRole("radio", { name: "내 신용카드 끝자리 5678" });
    expect(added).toBeChecked();
    expect(added).toHaveFocus();
    expect(screen.getByText("방금 등록한 카드예요")).toBeVisible();
    expect(screen.getByText("4 / 4")).toBeVisible();
    expect(screen.getByRole("combobox", { name: "할부" })).toBeEnabled();
    expect(screen.getByText("내 신용카드(5678) · 일시불")).toBeVisible();
  });

  it("scans a card with the camera to fill the number and expiry", async () => {
    const user = renderGuide();
    await user.click(await screen.findByRole("button", { name: "240" }));
    await user.click(screen.getByRole("button", { name: "구매하기" }));
    await user.click(screen.getByRole("button", { name: "새 카드 등록" }));
    await user.click(screen.getByRole("button", { name: "카메라로 스캔" }));
    expect(screen.getByRole("dialog", { name: "카드 스캔" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "카드 스캔" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "직접 입력하기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "카메라로 스캔" })).toHaveFocus(),
    );

    await user.click(screen.getByRole("button", { name: "카메라로 스캔" }));
    expect(
      await screen.findByText("카드 번호와 유효기간을 읽었어요", {}, { timeout: 3000 }),
    ).toBeVisible();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument(), {
      timeout: 3000,
    });
    expect(screen.getByRole("textbox", { name: "카드 번호" })).toHaveValue("9410 2048 7745 1609");
    expect(screen.getByRole("textbox", { name: "유효기간" })).toHaveValue("08/29");
    expect(screen.getByText(/생년월일과 비밀번호는 직접 입력해 주세요/)).toBeVisible();
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "생년월일 6자리" })).toHaveFocus(),
    );
  });

  it("ships sizes that arrive on different days apart", async () => {
    const user = renderGuide();
    await user.click(await screen.findByLabelText("사이즈별 도착일 다름"));
    await user.click(screen.getByRole("radio", { name: "버튼형" }));
    await user.click(screen.getByRole("button", { name: /^240/ }));
    await user.click(screen.getByRole("button", { name: /^245/ }));
    await user.click(screen.getByRole("button", { name: "구매하기" }));
    expect(screen.getByText("도착일이 달라 나눠서 보내요.")).toBeVisible();
  });

  it("toggles the like count and a restock alert on a sold-out row", async () => {
    const user = renderGuide();
    const like = await screen.findByRole("button", { name: "찜하기" });
    expect(like).toHaveTextContent("6.6천");
    await user.click(like);
    expect(like).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("checkbox", { name: "250 mm 품절" }));
    await user.click(screen.getByRole("radio", { name: "펼침 목록형" }));
    await user.click(trigger());
    const alert = screen.getByRole("button", { name: "250 재입고 알림" });
    await user.click(alert);
    expect(alert).toHaveAttribute("aria-pressed", "true");
    expect(alert).toHaveTextContent("알림 신청됨");
    expect(screen.getByText("250 mm가 들어오면 알려 드릴게요.")).toBeVisible();
    expect(trigger()).toHaveAttribute("aria-expanded", "true");
    await user.click(alert);
    expect(screen.getByText("250 mm 재입고 알림을 껐어요.")).toBeVisible();
    expect(screen.queryByText("250 mm가 들어오면 알려 드릴게요.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "처음부터" }));
    expect(like).toHaveAttribute("aria-pressed", "false");
  });

  it("switches photos and zooms in with a minimap of the enlarged area", async () => {
    const user = renderGuide();
    const photos = within(await screen.findByRole("region", { name: "상품 사진" }));
    expect(photos.getByRole("button", { name: "바깥쪽 측면 사진 확대" })).toBeVisible();
    await user.click(photos.getByRole("button", { name: "3/4 앞코와 끈" }));
    expect(photos.getByRole("button", { name: "3/4 앞코와 끈" })).toHaveAttribute(
      "aria-current",
      "true",
    );
    const photo = photos.getByRole("button", { name: "앞코와 끈 사진 확대" });
    vi.spyOn(photo, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 300, 200));
    expect(screen.queryByTestId("zoom-minimap")).toBeNull();
    fireEvent.pointerMove(photo, { pointerType: "mouse", clientX: 0, clientY: 0 });
    expect(screen.getByTestId("zoom-minimap")).toBeInTheDocument();
    fireEvent.pointerLeave(photo, { pointerType: "mouse" });
    expect(screen.queryByTestId("zoom-minimap")).toBeNull();
    photo.focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByTestId("zoom-minimap")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByTestId("zoom-minimap")).toBeNull();
  });

  it("turns photos with the previous and next buttons and with a sideways swipe", async () => {
    const user = renderGuide();
    const photos = within(await screen.findByRole("region", { name: "상품 사진" }));
    const current = () => photos.getByRole("button", { current: true });
    expect(current()).toHaveAccessibleName("1/4 바깥쪽 측면");
    await user.click(photos.getByRole("button", { name: "이전 사진" }));
    expect(current()).toHaveAccessibleName("4/4 뒤꿈치");
    await user.click(photos.getByRole("button", { name: "다음 사진" }));
    expect(current()).toHaveAccessibleName("1/4 바깥쪽 측면");
    const photo = () => photos.getByRole("button", { name: /사진 확대$/ });
    vi.spyOn(photo(), "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 300, 200));
    const touch = (type: "pointerDown" | "pointerUp", clientX: number, clientY = 100) =>
      fireEvent[type](photo(), { pointerType: "touch", clientX, clientY });
    touch("pointerDown", 200);
    touch("pointerUp", 120);
    expect(current()).toHaveAccessibleName("2/4 안쪽 측면");
    touch("pointerDown", 100);
    touch("pointerUp", 104, 140);
    expect(current()).toHaveAccessibleName("2/4 안쪽 측면");
    expect(screen.queryByTestId("zoom-minimap")).toBeNull();
    vi.spyOn(photo(), "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 300, 200));
    touch("pointerDown", 150);
    touch("pointerUp", 150);
    expect(screen.getByTestId("zoom-minimap")).toBeInTheDocument();
    touch("pointerDown", 150);
    fireEvent.pointerMove(photo(), { pointerType: "touch", buttons: 1, clientX: 60, clientY: 100 });
    touch("pointerUp", 60);
    expect(current()).toHaveAccessibleName("2/4 안쪽 측면");
    expect(screen.getByTestId("zoom-minimap")).toBeInTheDocument();
    touch("pointerDown", 150);
    touch("pointerUp", 150);
    expect(screen.queryByTestId("zoom-minimap")).toBeNull();
  });

  it("opens directly in English and links to the localized patterns", async () => {
    const router = createMemoryRouter(routes, {
      basename: "/en",
      initialEntries: ["/en/guides/sneaker-checkout"],
    });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(
      await screen.findByRole("heading", { name: "How should shoppers pick a shoe size?" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Select" })).toHaveAttribute(
      "href",
      "/en/patterns/select",
    );
    expect(screen.getByRole("link", { name: "Image Gallery" })).toHaveAttribute(
      "href",
      "/en/patterns/image-gallery",
    );
    expect(screen.getByRole("link", { name: "Image Magnifier" })).toHaveAttribute(
      "href",
      "/en/patterns/image-magnifier",
    );
  });
});
