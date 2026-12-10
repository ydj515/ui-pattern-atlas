import { render, screen, waitFor, within } from "@testing-library/react";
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
    expect(within(results()).getAllByRole("listitem")).toHaveLength(5);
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
    await user.click(screen.getByRole("button", { name: "문의하기" }));
    expect(screen.getByRole("status")).toHaveTextContent("중개사에게 문의를 보냈어요.");
    expect(screen.getByRole("button", { name: "문의 보냄" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "목록으로" }));
    await waitFor(() => expect(row).toHaveFocus());
    expect(screen.getByText("찜 1")).toBeVisible();
    expect(
      within(results()).getAllByRole("button", { name: "월세 500/38 찜하기" })[0],
    ).toHaveAttribute("aria-pressed", "true");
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

    await user.click(rows()[0]!);
    await user.click(rows()[0]!);
    expect(screen.getByText("찜한 매물이 없어요")).toBeVisible();
    expect(screen.getByText("찜만 보기를 끄면 모든 매물이 보여요.")).toBeVisible();
    await user.click(within(results()).getByRole("button", { name: "찜만 보기" }));
    expect(within(results()).getByText("매물 42개")).toBeVisible();
  });

  it("sorts the saved rooms by rent or by the walk to the station", async () => {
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

    expect(rents()).toHaveLength(4);
    await user.selectOptions(screen.getByRole("combobox", { name: "정렬" }), "월세 낮은순");
    expect(rents()).toEqual(rents().toSorted((x, y) => x - y));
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
