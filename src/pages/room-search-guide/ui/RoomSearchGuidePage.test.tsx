import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/studio-search"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const filters = () => within(screen.getByRole("region", { name: "필터" }));
const results = () => screen.getByRole("region", { name: "매물 목록" });
const count = () => within(results()).getByText(/^매물 \d+개$|^매물을 불러오는 중$/);

/** The filters the guide asks for: rent, walk, then pets. */
async function chooseAll(user: ReturnType<typeof userEvent.setup>) {
  await user.click(filters().getByRole("button", { name: "50만 원 이하" }));
  await user.click(filters().getByRole("button", { name: "10분 이내" }));
  await user.click(filters().getByRole("button", { name: "반려동물" }));
}

describe("room search guide", () => {
  it("narrows the list with every tap", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "고른 필터를 언제 결과에 반영할까?",
    );
    expect(choice().getByText("누르는 즉시", { selector: "p" })).toBeVisible();
    expect(count()).toHaveTextContent("매물 42개");
    await user.click(filters().getByRole("button", { name: "50만 원 이하" }));
    expect(count()).toHaveTextContent("매물 18개");
    await user.click(filters().getByRole("button", { name: "10분 이내" }));
    await user.click(filters().getByRole("button", { name: "반려동물" }));
    expect(count()).toHaveTextContent("매물 5개");
    const rooms = within(results()).getByRole("list", { name: "매물 목록" });
    expect(within(rooms).getAllByRole("listitem")).toHaveLength(5);
  });

  it("filters by layout, deposit, monthly cost, size and move-in, as room apps do", async () => {
    const user = await renderGuide();
    const press = (name: string) => user.click(filters().getByRole("button", { name }));
    await press("분리형");
    await press("복층");
    expect(count()).toHaveTextContent("매물 28개");
    expect(filters().getByRole("heading", { name: "필터 조건 2개" })).toBeVisible();
    await press("1,000만 원 이하");
    await press("60만 원 이하");
    const withFee = filters().getByRole("checkbox", { name: "관리비 포함해서 계산" });
    await user.click(withFee);
    await press("20㎡ 이상");
    await press("즉시 입주");
    const shown = Number(/(\d+)/.exec(count().textContent!)![1]);
    expect(shown).toBeGreaterThan(0);
    for (const row of within(results()).getAllByRole("button", { name: /^월세 [\d,]+\/\d+$/ })) {
      const [deposit] = /[\d,]+/.exec(row.textContent!)!;
      expect(Number(deposit.replace(",", ""))).toBeLessThanOrEqual(1000);
    }

    // Each condition shows as a chip over the results, and its button takes it off again.
    const chips = within(within(results()).getByRole("list", { name: "적용한 조건" }));
    expect(chips.getAllByRole("button")).toHaveLength(6);
    await user.click(chips.getByRole("button", { name: "즉시 입주 조건 빼기" }));
    expect(filters().getByRole("button", { name: "즉시 입주" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    expect(screen.getByText("즉시 입주 조건을 뺐어요")).toBeInTheDocument();
    await waitFor(() =>
      expect(
        chips.getByRole("button", { name: "월세+관리비 60만 원 이하 조건 빼기" }),
      ).toBeDefined(),
    );
    expect(Number(/(\d+)/.exec(count().textContent!)![1])).toBeGreaterThanOrEqual(shown);
  });

  it("saves the conditions for new-listing alerts, one set at a time", async () => {
    const user = await renderGuide();
    await user.click(filters().getByRole("button", { name: "오픈형" }));
    const alert = () => within(results()).getByRole("button", { name: "이 조건 알림 받기" });
    await user.click(alert());
    expect(alert()).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("이 조건에 맞는 새 매물이 올라오면 알려 드릴게요")).toBeInTheDocument();
    // Other conditions are another alert; going back to the first finds it still on.
    await user.click(filters().getByRole("button", { name: "주차" }));
    expect(alert()).toHaveAttribute("aria-pressed", "false");
    await user.click(filters().getByRole("button", { name: "주차" }));
    expect(alert()).toHaveAttribute("aria-pressed", "true");
  });

  it("keeps an alert to its own neighborhood", async () => {
    const user = await renderGuide();
    await user.click(filters().getByRole("button", { name: "오픈형" }));
    const alert = () => within(results()).getByRole("button", { name: "이 조건 알림 받기" });
    await user.click(alert());
    // The other neighborhood starts over; the same filter there is a new alert.
    await user.click(screen.getByRole("checkbox", { name: "매물이 적은 동네" }));
    await user.click(filters().getByRole("button", { name: "오픈형" }));
    expect(alert()).toHaveAttribute("aria-pressed", "false");
    await user.click(screen.getByRole("checkbox", { name: "매물이 적은 동네" }));
    await user.click(filters().getByRole("button", { name: "오픈형" }));
    expect(alert()).toHaveAttribute("aria-pressed", "true");
  });

  it("clears every condition from an empty result", async () => {
    const user = await renderGuide();
    for (const name of ["300만 원 이하", "40만 원 이하", "25㎡ 이상", "반려동물"]) {
      await user.click(filters().getByRole("button", { name }));
    }
    expect(within(results()).getByText("조건에 맞는 매물이 없어요.")).toBeVisible();
    // It suggests the conditions that bring rooms back, most first, and each one works.
    const loosen = within(within(results()).getByRole("list", { name: "뺄 만한 조건" }));
    const suggestions = loosen.getAllByRole("button");
    expect(suggestions.length).toBeGreaterThan(0);
    const [, label, found] = /^(.+) 빼고 (\d+)개 보기$/.exec(suggestions[0]!.textContent!)!;
    await user.click(suggestions[0]!);
    expect(count()).toHaveTextContent(`매물 ${found}개`);
    expect(
      filters().getByRole("button", { name: label!.replace(/^.+ (?=\d)/, "") }),
    ).toHaveAttribute("aria-pressed", "false");
    for (const name of ["300만 원 이하", "40만 원 이하", "25㎡ 이상", "반려동물"]) {
      const button = filters().getByRole("button", { name });
      if (button.getAttribute("aria-pressed") === "false") await user.click(button);
    }
    await user.click(within(results()).getByRole("button", { name: "조건 모두 지우기" }));
    expect(count()).toHaveTextContent("매물 42개");
    expect(within(results()).queryByRole("list", { name: "적용한 조건" })).not.toBeInTheDocument();
  });

  it("keeps the list until filters are applied", async () => {
    const user = await renderGuide();
    await user.click(method("적용 버튼"));
    const apply = filters().getByRole("button", { name: "적용" });
    expect(apply).toBeDisabled();
    await chooseAll(user);
    expect(count()).toHaveTextContent("매물 42개");
    await user.click(apply);
    expect(count()).toHaveTextContent("매물 5개");
    expect(apply).toBeDisabled();
  });

  it("reloads the list on every tap when the search is slow", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("느린 검색"));
    expect(choice().getByText("적용 버튼", { selector: "p" })).toBeVisible();
    await user.click(filters().getByRole("button", { name: "50만 원 이하" }));
    expect(count()).toHaveTextContent("매물을 불러오는 중");
    expect(results()).toHaveAttribute("aria-busy", "true");
    expect(await within(results()).findByText("매물 18개", {}, { timeout: 2000 })).toBeVisible();
  });

  it("shows on the button when the filters leave nothing", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("느린 검색"));
    await user.click(screen.getByLabelText("매물이 적은 동네"));
    expect(choice().getByText("결과 수 미리보기", { selector: "p" })).toBeVisible();
    await user.click(method("결과 수 미리보기"));
    expect(filters().getByRole("button", { name: "매물 9개 보기" })).toBeEnabled();
    await user.click(filters().getByRole("button", { name: "50만 원 이하" }));
    await user.click(filters().getByRole("button", { name: "10분 이내" }));
    expect(filters().getByRole("button", { name: "매물 1개 보기" })).toBeEnabled();
    await user.click(filters().getByRole("button", { name: "반려동물" }));
    expect(filters().getByRole("button", { name: "맞는 매물 없음" })).toBeDisabled();
    await user.click(filters().getByRole("button", { name: "반려동물" }));
    await user.click(filters().getByRole("button", { name: "매물 1개 보기" }));
    expect(await within(results()).findByText("매물 1개", {}, { timeout: 2000 })).toBeVisible();
  });

  it("ends at zero in the quiet neighborhood and says what to loosen", async () => {
    const user = await renderGuide();
    await user.click(screen.getByLabelText("매물이 적은 동네"));
    expect(choice().getByText("누르는 즉시", { selector: "p" })).toBeVisible();
    await chooseAll(user);
    expect(within(results()).getByText("조건에 맞는 매물이 없어요.")).toBeVisible();
    await user.click(filters().getByRole("button", { name: "초기화" }));
    expect(count()).toHaveTextContent("매물 9개");
  });

  it("opens a listing, saves it and asks the agent, then goes back to the list", async () => {
    const user = await renderGuide();
    const row = within(results()).getAllByRole("button", { name: "월세 500/38" })[0]!;
    await user.click(row);
    expect(screen.getByRole("heading", { name: "월세 500/38" })).toHaveFocus();
    expect(screen.getByText("관리비 3만 · 1월 중 입주")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "찜하기" }));

    // The photos start at the floor plan and step through the room.
    const photos = within(screen.getByRole("region", { name: "매물 사진" }));
    expect(photos.getByText("평면도 1/4")).toBeVisible();
    expect(photos.getByRole("button", { name: "이전 사진" })).toBeDisabled();
    await user.click(photos.getByRole("button", { name: "다음 사진" }));
    expect(photos.getByText("방 2/4")).toBeVisible();

    // Asking needs a question and a phone number.
    await user.click(screen.getByRole("button", { name: "문의하기" }));
    const sheet = within(screen.getByRole("dialog", { name: "중개사에게 문의" }));
    expect(sheet.getByRole("heading", { name: "중개사에게 문의" })).toHaveFocus();
    expect(sheet.getByRole("checkbox", { name: "안심번호로 연락받기" })).toBeChecked();
    await user.click(sheet.getByRole("button", { name: "문의 보내기" }));
    expect(sheet.getByText("궁금한 점을 고르거나 남길 말을 써 주세요.")).toBeVisible();
    expect(sheet.getByRole("checkbox", { name: "지금 계약할 수 있나요?" })).toHaveFocus();
    await user.click(sheet.getByRole("checkbox", { name: "방을 보러 갈 수 있나요?" }));
    await user.selectOptions(
      sheet.getByRole("combobox", { name: "방문 희망일" }),
      "12월 12일 (토)",
    );
    await user.click(sheet.getByRole("button", { name: "문의 보내기" }));
    const phone = sheet.getByRole("textbox", { name: "연락처" });
    expect(phone).toHaveFocus();
    expect(phone).toHaveAccessibleDescription("연락처를 확인해 주세요.");
    await user.type(phone, "01012345678");
    expect(phone).toHaveValue("010-1234-5678");
    await user.click(sheet.getByRole("button", { name: "문의 보내기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("중개사에게 문의를 보냈어요.");
    expect(screen.getByRole("button", { name: "문의 보냄" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "목록으로" }));
    await waitFor(() => expect(row).toHaveFocus());
    expect(screen.getByText("찜 1")).toBeVisible();
    expect(
      within(results()).getAllByRole("button", { name: "월세 500/38 찜하기" })[0],
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("closes the inquiry with Escape and gives the focus back", async () => {
    const user = await renderGuide();
    await user.click(within(results()).getAllByRole("button", { name: "월세 500/38" })[0]!);
    const ask = screen.getByRole("button", { name: "문의하기" });
    await user.click(ask);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(ask).toHaveFocus());
  });

  it("groups close listings on the map and zooms into a group when it is pressed", async () => {
    const user = await renderGuide();
    await user.click(within(results()).getByRole("button", { name: "지도" }));
    const map = () => within(screen.getByRole("list", { name: "지도의 매물" }));
    // Groups zoom in when pressed, or list their rooms once the map is as close as it goes.
    const groups = () => map().queryAllByRole("button", { name: /매물 \d+개 (묶음|목록)/ });
    const singles = () => map().queryAllByRole("button", { name: / 매물$/ });
    const onMap = () =>
      singles().length +
      groups().reduce(
        (sum, group) => sum + Number(/매물 (\d+)개/.exec(group.getAttribute("aria-label")!)![1]),
        0,
      );
    expect(onMap()).toBe(42);
    const before = groups().length;
    const group = groups()[0]!;
    const members = group.dataset.listings!.split(" ");
    await user.click(group);
    expect(screen.getByRole("button", { name: "지도 축소" })).toBeEnabled();
    expect(group).not.toBeInTheDocument();
    expect(onMap()).toBe(42);
    expect(groups().length).not.toBe(before);
    // The first listing of the group takes the focus, on its own or in a smaller group.
    await waitFor(() =>
      expect(document.activeElement?.getAttribute("data-listings")?.split(" ")).toContain(
        members[0],
      ),
    );

    const pin = singles()[0]!;
    await user.click(pin);
    expect(pin).toHaveAttribute("aria-pressed", "true");
    const sheet = screen.getByRole("region", { name: "이 근처 매물 1개" });
    const row = within(sheet).getByRole("button", { name: /^월세 [\d,]+\/\d+$/ });
    const price = row.textContent!;
    await user.click(row);
    expect(screen.getByRole("heading", { name: price })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "목록으로" }));
    await waitFor(() => expect(within(sheet).getByRole("button", { name: price })).toHaveFocus());
    await user.click(within(sheet).getByRole("button", { name: "닫기" }));
    expect(screen.queryByRole("region", { name: "이 근처 매물 1개" })).not.toBeInTheDocument();

    await user.click(filters().getByRole("button", { name: "반려동물" }));
    expect(count()).toHaveTextContent(`매물 ${onMap()}개`);
    expect(onMap()).toBeLessThan(42);
  });

  it("shows only the saved rooms in the list, and keeps that on the map", async () => {
    const user = await renderGuide();
    const rows = () => within(results()).getAllByRole("button", { name: / 찜하기$/ });
    await user.click(rows()[0]!);
    await user.click(rows()[2]!);
    await user.click(within(results()).getByRole("button", { name: "찜만 보기" }));
    expect(within(results()).getByText("찜한 매물 2개")).toBeVisible();
    expect(rows()).toHaveLength(2);

    await user.click(within(results()).getByRole("button", { name: "지도" }));
    expect(screen.getByRole("button", { name: "찜한 매물만 보기" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("이 지역 찜한 매물 2개")).toBeVisible();
    await user.click(within(results()).getByRole("button", { name: "목록" }));

    // Taking a room off moves the focus to the next heart, and the last one to "show every room".
    await user.click(rows()[0]!);
    expect(screen.getByText("찜을 해제했어요")).toBeInTheDocument();
    expect(rows()).toHaveLength(1);
    await waitFor(() => expect(rows()[0]).toHaveFocus());
    await user.click(rows()[0]!);
    expect(screen.getByText("찜한 매물이 없어요")).toBeVisible();
    const showAll = screen.getByRole("button", { name: "전체 매물 보기" });
    await waitFor(() => expect(showAll).toHaveFocus());
    await user.click(showAll);
    expect(within(results()).getByText("매물 42개")).toBeVisible();
    expect(within(results()).getByRole("button", { name: "찜만 보기" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("keeps the sort bar in place, and resets saved-only and the sort with the demo", async () => {
    const user = await renderGuide();
    const sort = () => screen.getByRole("combobox", { name: "정렬" });
    await user.selectOptions(sort(), "넓은순");
    await user.click(within(results()).getByRole("button", { name: "찜만 보기" }));
    // Nothing saved yet: the sort stays where it was, with nothing to sort.
    expect(sort()).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "처음부터" }));
    expect(sort()).toHaveValue("recommended");
    expect(sort()).toBeEnabled();
    expect(within(results()).getByRole("button", { name: "찜만 보기" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
  });

  it("does not carry a saved room over to the other neighborhood", async () => {
    const user = await renderGuide();
    for (const heart of within(results())
      .getAllByRole("button", { name: / 찜하기$/ })
      .slice(0, 15)) {
      await user.click(heart);
    }
    await user.click(screen.getByRole("checkbox", { name: "매물이 적은 동네" }));
    for (const heart of within(results()).getAllByRole("button", { name: / 찜하기$/ })) {
      expect(heart).toHaveAttribute("aria-pressed", "false");
    }
  });

  it("keeps Tab inside the inquiry", async () => {
    const user = await renderGuide();
    await user.click(within(results()).getAllByRole("button", { name: "월세 500/38" })[0]!);
    await user.click(screen.getByRole("button", { name: "문의하기" }));
    const sheet = screen.getByRole("dialog", { name: "중개사에게 문의" });
    expect(screen.getByRole("button", { name: "문의하기" }).closest("[inert]")).not.toBeNull();
    await user.tab({ shift: true });
    expect(sheet).toContainElement(document.activeElement as HTMLElement);
    within(sheet).getAllByRole("button").at(-1)!.focus();
    await user.tab();
    expect(sheet).toContainElement(document.activeElement as HTMLElement);
  });

  it("scrolls the map sheet with the wheel instead of zooming the map", async () => {
    const user = await renderGuide();
    await user.click(within(results()).getByRole("button", { name: "지도" }));
    for (let step = 0; step < 3; step++) {
      await user.click(screen.getByRole("button", { name: "지도 확대" }));
    }
    const marker = within(screen.getByRole("list", { name: "지도의 매물" })).getAllByRole(
      "button",
    )[0]!;
    await user.click(marker);
    const sheet = screen.getByRole("region", { name: /^이 근처 매물 \d+개$/ });
    fireEvent.wheel(sheet, { deltaY: 100 });
    expect(sheet).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "지도 축소" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "지도 확대" })).toBeDisabled();
  });

  it("closes the map sheet with Escape and gives the focus back to its marker", async () => {
    const user = await renderGuide();
    await user.click(within(results()).getByRole("button", { name: "지도" }));
    for (let step = 0; step < 3; step++) {
      await user.click(screen.getByRole("button", { name: "지도 확대" }));
    }
    const marker = within(screen.getByRole("list", { name: "지도의 매물" })).getAllByRole(
      "button",
      { name: /^같은 자리 매물 \d+개 목록$|^월세.* 매물$/ },
    )[0]!;
    await user.click(marker);
    const sheet = screen.getByRole("region", { name: /^이 근처 매물 \d+개$/ });
    await user.click(within(sheet).getAllByRole("button", { name: / 찜하기$/ })[0]!);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("region", { name: /^이 근처 매물/ })).not.toBeInTheDocument();
    await waitFor(() => expect(marker).toHaveFocus());
  });

  it("sorts the saved rooms by monthly cost, the walk to the station or size", async () => {
    const user = await renderGuide();
    const likes = () => within(results()).getAllByRole("button", { name: / 찜하기$/ });
    for (const index of [0, 3, 6, 9]) await user.click(likes()[index]!);
    await user.click(within(results()).getByRole("button", { name: "찜만 보기" }));
    const list = () => within(results()).getByRole("list", { name: "매물 목록" });
    const rents = () =>
      within(list())
        .getAllByRole("button", { name: /^월세 [\d,]+\/\d+$/ })
        .map((row) => Number(/\/(\d+)$/.exec(row.textContent!)![1]));
    const walks = () =>
      within(list())
        .getAllByText(/역 \d+분$/)
        .map((line) => Number(/(\d+)분$/.exec(line.textContent!)![1]));

    const costs = () =>
      within(list())
        .queryAllByText(/^월세\+관리비 \d+만$/)
        .map((line) => Number(/(\d+)만$/.exec(line.textContent!)![1]));
    const sizes = () =>
      within(list())
        .getAllByText(/역 \d+분$/)
        .map((line) => Number(/^(\d+)㎡/.exec(line.textContent!)![1]));

    expect(rents()).toHaveLength(4);
    expect(costs()).toHaveLength(0);
    await user.selectOptions(screen.getByRole("combobox", { name: "정렬" }), "월 고정비 낮은순");
    expect(costs()).toHaveLength(4);
    expect(costs()).toEqual(costs().toSorted((x, y) => x - y));
    await user.selectOptions(screen.getByRole("combobox", { name: "정렬" }), "넓은순");
    expect(sizes()).toEqual(sizes().toSorted((x, y) => y - x));
    expect(costs()).toHaveLength(0);
    await user.selectOptions(screen.getByRole("combobox", { name: "정렬" }), "역에서 가까운순");
    expect(walks()).toEqual(walks().toSorted((x, y) => x - y));
    expect(rents()).toHaveLength(4);
  });

  it("counts the rooms in view and marks saved rooms on the map", async () => {
    const user = await renderGuide();
    // Saves the first room in the list, then finds it on the map inside a group.
    const first = within(results()).getAllByRole("button", { name: /^월세 [\d,]+\/\d+$/ })[0]!;
    const price = first.textContent!;
    await user.click(within(results()).getAllByRole("button", { name: `${price} 찜하기` })[0]!);
    await user.click(within(results()).getByRole("button", { name: "지도" }));
    const map = () => within(screen.getByRole("list", { name: "지도의 매물" }));
    expect(screen.getByText("이 지역 매물 42개")).toBeVisible();
    expect(map().getAllByRole("button", { name: /\(찜 1개\)|^찜한 / })).toHaveLength(1);

    // Only the saved room stays on the map, and the count says so.
    await user.click(screen.getByRole("button", { name: "찜한 매물만 보기" }));
    expect(screen.getByRole("button", { name: "찜한 매물만 보기" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByText("이 지역 찜한 매물 1개")).toBeVisible();
    expect(map().getAllByRole("button")).toHaveLength(1);
    expect(map().getByRole("button", { name: /^찜한 / })).toBeVisible();
    await user.click(map().getByRole("button", { name: /^찜한 / }));
    await user.click(
      within(screen.getByRole("region", { name: "이 근처 매물 1개" })).getByRole("button", {
        name: / 찜하기$/,
      }),
    );
    expect(screen.getByText("찜한 매물이 없어요")).toBeVisible();
    expect(map().queryAllByRole("button")).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "찜한 매물만 보기" }));

    await user.click(screen.getByRole("button", { name: "지도 확대" }));
    await user.click(screen.getByRole("button", { name: "지도 확대" }));
    const shown = Number(/(\d+)개/.exec(screen.getByText(/^이 지역 매물/).textContent!)![1]);
    expect(shown).toBeLessThan(42);
    await user.click(screen.getByRole("button", { name: "처음 위치로" }));
    expect(screen.getByText("이 지역 매물 42개")).toBeVisible();

    // Saving from the sheet marks the room's own marker.
    const pin = map().getAllByRole("button", { name: /^월세.* 매물$/ })[0]!;
    const label = pin.getAttribute("aria-label")!;
    await user.click(pin);
    await user.click(
      within(screen.getByRole("region", { name: "이 근처 매물 1개" })).getByRole("button", {
        name: / 찜하기$/,
      }),
    );
    expect(map().getByRole("button", { name: `찜한 ${label}` })).toBeVisible();
  });

  it("lists a group that stays together at the closest zoom", async () => {
    const user = await renderGuide();
    await user.click(within(results()).getByRole("button", { name: "지도" }));
    for (let step = 0; step < 3; step++) {
      await user.click(screen.getByRole("button", { name: "지도 확대" }));
    }
    expect(screen.getByRole("button", { name: "지도 확대" })).toBeDisabled();
    const group = within(screen.getByRole("list", { name: "지도의 매물" })).getAllByRole("button", {
      name: /^같은 자리 매물 \d+개 목록$/,
    })[0]!;
    const size = /(\d+)개/.exec(group.getAttribute("aria-label")!)![1]!;
    await user.click(group);
    expect(group).toHaveAttribute("aria-pressed", "true");
    const sheet = screen.getByRole("region", { name: `이 근처 매물 ${size}개` });
    expect(within(sheet).getAllByRole("listitem")).toHaveLength(Number(size));
  });

  it("splits the markers as the map zooms in and goes back to the start", async () => {
    const user = await renderGuide();
    await user.click(within(results()).getByRole("button", { name: "지도" }));
    const markers = () =>
      within(screen.getByRole("list", { name: "지도의 매물" })).getAllByRole("button");
    const singles = () =>
      markers().filter((marker) => / 매물$/.test(marker.getAttribute("aria-label")!)).length;
    const before = singles();
    expect(screen.getByRole("button", { name: "지도 축소" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "지도 확대" }));
    await user.click(screen.getByRole("button", { name: "지도 확대" }));
    expect(singles()).toBeGreaterThan(before);
    await user.click(screen.getByRole("button", { name: "처음 위치로" }));
    expect(singles()).toBe(before);
    expect(screen.queryByRole("button", { name: "처음 위치로" })).not.toBeInTheDocument();
    screen.getByRole("group", { name: "망원동 일대" }).focus();
    await user.keyboard("+");
    expect(screen.getByRole("button", { name: "지도 축소" })).toBeEnabled();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: "처음 위치로" })).toBeVisible();
  });

  it("suggests the list or the map for what renters look at first", async () => {
    const user = await renderGuide();
    const also = () => choice().getByText("보기 방식").parentElement;
    expect(also()).toHaveTextContent("보기 방식 목록 월세, 관리비, 옵션이");
    await user.click(screen.getByRole("button", { name: "위치" }));
    expect(also()).toHaveTextContent("보기 방식 지도 역과 큰길, 공원 사이");
    expect(screen.getByText("역과 동네 위치를 먼저 봄")).toBeInTheDocument();
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/studio-search"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "When should chosen filters update the results?",
    );
    expect(screen.getByText("42 listings")).toBeVisible();
  });
});
