import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, RouterProvider } from "react-router";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";
import { LocaleProvider } from "@/shared/i18n/locale";

async function renderGuide() {
  const router = createMemoryRouter(routes, { initialEntries: ["/guides/budget-app-start"] });
  render(<RouterProvider router={router} />);
  await screen.findByRole("heading", { level: 1 });
  return userEvent.setup();
}

const choice = () => within(screen.getByRole("region", { name: "이 조건에서의 선택" }));
const method = (name: string) => screen.getByRole("radio", { name });
const tour = () => within(screen.getByRole("dialog", { name: "둘러보기" }));
const records = () => screen.queryByRole("list", { name: "기록" });
const sheet = (name: string) => within(screen.getByRole("dialog", { name }));

describe("onboarding guide", () => {
  it("opens with welcome slides that can be paged through or skipped", async () => {
    const user = await renderGuide();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "처음 연 사람에게 무엇을 어떻게 알려 줄까?",
    );
    expect(choice().getByText("시작 체크리스트", { selector: "p" })).toBeVisible();
    const slides = () => within(screen.getByRole("dialog", { name: "앱 소개" }));
    expect(slides().getByRole("heading", { name: "쓴 돈을 한 줄로 적어요" })).toBeVisible();
    expect(slides().getByText("슬라이드 1/3")).toBeInTheDocument();
    await user.click(slides().getByRole("button", { name: "다음" }));
    await user.click(slides().getByRole("button", { name: "다음" }));
    expect(slides().getByRole("heading", { name: "한 달을 한눈에 돌아봐요" })).toBeVisible();
    expect(slides().queryByRole("button", { name: "건너뛰기" })).not.toBeInTheDocument();
    // The home screen under the slides is out of reach until they close, then takes the focus.
    expect(screen.getByRole("button", { name: "기록 추가" }).closest("[inert]")).not.toBeNull();
    await user.click(slides().getByRole("button", { name: "시작하기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "기록 추가" })).toHaveFocus());
    expect(screen.getByText("기록이 없어요.")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "광고 보고 설치" }));
    expect(choice().getByText("온보딩 슬라이드", { selector: "p" })).toBeVisible();
    await user.click(slides().getByRole("button", { name: "건너뛰기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("tours a first-timer through three stops and leaves the work to do", async () => {
    const user = await renderGuide();
    await user.click(method("둘러보기 투어"));
    expect(tour().getByText("여기서 쓴 돈을 기록해요.")).toBeVisible();
    expect(tour().getByText("1/3")).toBeVisible();
    await user.click(tour().getByRole("button", { name: "다음" }));
    expect(tour().getByText("예산을 정하면 남은 돈을 보여 줘요.")).toBeVisible();
    // The focus moves with the tip, so the keyboard carries on from it.
    await waitFor(() => expect(tour().getByRole("button", { name: "다음" })).toHaveFocus());
    await user.keyboard("{Enter}");
    await waitFor(() => expect(tour().getByRole("button", { name: "시작하기" })).toHaveFocus());
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "기록 추가" })).toHaveFocus());
    expect(screen.getByText("예산 없음")).toBeVisible();
    expect(screen.getByText("기록이 없어요.")).toBeVisible();
    // After the tour, the budget can still be set.
    await user.click(screen.getByRole("button", { name: "예산 정하기" }));
    expect(sheet("이번 달 예산").getByRole("textbox", { name: "한 달 예산" })).toHaveFocus();
  });

  it("points out what moved for someone back after an update", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "업데이트 후" }));
    expect(choice().getByText("둘러보기 투어", { selector: "p" })).toBeVisible();
    await user.click(method("둘러보기 투어"));
    expect(tour().getByText("기록 추가 버튼이 아래 가운데로 옮겨졌어요.")).toBeVisible();
    await user.click(tour().getByRole("button", { name: "건너뛰기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "기록 추가" })).toHaveFocus());
    expect(within(records()!).getAllByRole("listitem")).toHaveLength(3);
  });

  it("ticks off the setup checklist one task at a time", async () => {
    const user = await renderGuide();
    await user.click(method("시작 체크리스트"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const tasks = within(screen.getByRole("region", { name: "시작하기 0/3" }));
    await user.click(tasks.getByRole("button", { name: "예산 정하기" }));
    expect(sheet("이번 달 예산").getByRole("textbox", { name: "한 달 예산" })).toHaveValue(
      "600,000",
    );
    await user.click(sheet("이번 달 예산").getByRole("button", { name: "저장" }));
    expect(screen.getByRole("heading", { name: "시작하기 1/3" })).toBeVisible();
    expect(screen.getByText("예산 600,000원 중 600,000원 남음")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "첫 지출 기록하기" }));
    await user.type(sheet("지출 기록").getByRole("textbox", { name: "쓴 금액" }), "4500");
    await user.click(sheet("지출 기록").getByRole("button", { name: "저장" }));
    await user.click(screen.getByRole("button", { name: "매일 밤 9시 알림 받기" }));
    expect(await screen.findByText("매일 밤 9시에 알려 드릴게요.")).toBeVisible();
    expect(screen.getByRole("heading", { name: "준비가 끝났어요" })).toBeVisible();
    expect(screen.getByRole("button", { name: "예산 정하기 완료" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "닫기" }));
    expect(screen.queryByRole("heading", { name: "준비가 끝났어요" })).not.toBeInTheDocument();
  });

  it("shows a finished checklist to someone who already set everything up", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "업데이트 후" }));
    await user.click(method("시작 체크리스트"));
    expect(screen.getByRole("heading", { name: "준비가 끝났어요" })).toBeVisible();
  });

  it("offers the first steps where the screen is empty, and an import for switchers", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "다른 앱에서 옮김" }));
    expect(choice().getByText("빈 화면 안내", { selector: "p" })).toBeVisible();
    await user.click(method("빈 화면 안내"));
    expect(screen.getByText("아직 기록이 없어요")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "다른 앱 기록 가져오기" }));
    expect(await screen.findByText("다른 앱 기록 3개를 가져왔어요.")).toBeVisible();
    expect(within(records()!).getAllByRole("listitem")).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "예산 정하기" }));
    await user.click(sheet("이번 달 예산").getByRole("button", { name: "저장" }));
    expect(screen.getByText("예산 600,000원 중 569,500원 남음")).toBeVisible();
  });

  it("logs spending with an amount, place and category, and deletes it", async () => {
    const user = await renderGuide();
    await user.click(method("빈 화면 안내"));
    const add = screen.getByRole("button", { name: "기록 추가" });
    await user.click(add);
    const form = sheet("지출 기록");
    const amount = form.getByRole("textbox", { name: "쓴 금액" });
    expect(amount).toHaveFocus();
    expect(form.getByRole("button", { name: "저장" })).toBeDisabled();
    await user.type(amount, "012a800");
    expect(amount).toHaveValue("12,800");
    await user.type(form.getByRole("textbox", { name: "어디에 썼나요" }), "망원시장");
    await user.click(form.getByRole("radio", { name: "생활" }));
    await user.keyboard("{Enter}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await waitFor(() => expect(add).toHaveFocus());
    expect(within(records()!).getByText("생활 · 오늘")).toBeVisible();
    expect(screen.getByText("12,800원")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "예산 정하기" }));
    const budget = sheet("이번 달 예산").getByRole("textbox", { name: "한 달 예산" });
    await user.clear(budget);
    await user.type(budget, "10000");
    await user.click(sheet("이번 달 예산").getByRole("button", { name: "저장" }));
    expect(screen.getByText("예산 10,000원에서 2,800원 넘음")).toBeVisible();

    // Pressing the record opens it to change or delete; a delete can be undone.
    await user.click(screen.getByRole("button", { name: "망원시장 12,800원 기록 고치기" }));
    const edit = sheet("기록 고치기");
    expect(edit.getByRole("textbox", { name: "쓴 금액" })).toHaveValue("12,800");
    await user.selectOptions(edit.getByRole("combobox", { name: "날짜" }), "12월 9일 (어제)");
    await user.click(edit.getByRole("button", { name: "저장" }));
    expect(within(records()!).getByText("생활 · 어제")).toBeVisible();
    expect(await screen.findByText("기록을 고쳤어요.")).toBeVisible();

    await user.click(screen.getByRole("button", { name: "망원시장 12,800원 기록 고치기" }));
    await user.selectOptions(
      sheet("기록 고치기").getByRole("combobox", { name: "날짜" }),
      "12월 3일",
    );
    await user.click(sheet("기록 고치기").getByRole("button", { name: "삭제" }));
    expect(screen.getByText("아직 기록이 없어요")).toBeVisible();
    expect(screen.getByRole("status")).toHaveTextContent("망원시장 기록을 지웠어요.");
    await waitFor(() => expect(screen.getByRole("button", { name: "되돌리기" })).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "되돌리기" }));
    expect(within(records()!).getByText("생활 · 어제")).toBeVisible();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "망원시장 12,800원 기록 고치기" })).toHaveFocus(),
    );

    // Left alone, Undo goes after five seconds and hands the focus to adding a record.
    await user.click(screen.getByRole("button", { name: "망원시장 12,800원 기록 고치기" }));
    await user.click(sheet("기록 고치기").getByRole("button", { name: "삭제" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "되돌리기" })).toHaveFocus());
    await waitFor(
      () => expect(screen.queryByRole("button", { name: "되돌리기" })).not.toBeInTheDocument(),
      { timeout: 6000 },
    );
    expect(screen.getByRole("button", { name: "기록 추가" })).toHaveFocus();
  }, 15_000);

  it("closes the sheet on Escape without saving", async () => {
    const user = await renderGuide();
    await user.click(method("빈 화면 안내"));
    await user.click(screen.getByRole("button", { name: "첫 지출 기록하기" }));
    await user.type(sheet("지출 기록").getByRole("textbox", { name: "쓴 금액" }), "3000");
    // Shift+Tab from the first field goes to the end of the sheet, not to the screen behind it.
    await user.tab({ shift: true });
    expect(screen.getByRole("dialog", { name: "지출 기록" })).toContainElement(
      document.activeElement as HTMLElement,
    );
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("아직 기록이 없어요")).toBeVisible();
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "첫 지출 기록하기" })).toHaveFocus(),
    );
  });

  it("opens in English", async () => {
    const router = createMemoryRouter(routes, { initialEntries: ["/guides/budget-app-start"] });
    render(
      <LocaleProvider locale="en">
        <RouterProvider router={router} />
      </LocaleProvider>,
    );
    expect(await screen.findByRole("heading", { level: 1 })).toHaveTextContent(
      "What should people see the first time they open an app?",
    );
    expect(screen.getByRole("dialog", { name: "About the app" })).toHaveTextContent(
      "Log spending in one line",
    );
  });
});
