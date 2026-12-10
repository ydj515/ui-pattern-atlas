import { render, screen, within } from "@testing-library/react";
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
    await user.click(slides().getByRole("button", { name: "시작하기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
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
    await user.click(tour().getByRole("button", { name: "다음" }));
    await user.click(tour().getByRole("button", { name: "시작하기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("예산 없음")).toBeVisible();
    expect(screen.getByText("기록이 없어요.")).toBeVisible();
  });

  it("points out what moved for someone back after an update", async () => {
    const user = await renderGuide();
    await user.click(screen.getByRole("button", { name: "업데이트 후" }));
    expect(choice().getByText("둘러보기 투어", { selector: "p" })).toBeVisible();
    await user.click(method("둘러보기 투어"));
    expect(tour().getByText("기록 추가 버튼이 아래 가운데로 옮겨졌어요.")).toBeVisible();
    await user.click(tour().getByRole("button", { name: "건너뛰기" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(records()!).getAllByRole("listitem")).toHaveLength(3);
  });

  it("ticks off the setup checklist one task at a time", async () => {
    const user = await renderGuide();
    await user.click(method("시작 체크리스트"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const tasks = within(screen.getByRole("region", { name: "시작하기 0/3" }));
    await user.click(tasks.getByRole("button", { name: "예산 정하기" }));
    expect(screen.getByRole("heading", { name: "시작하기 1/3" })).toBeVisible();
    expect(screen.getByText("예산 600,000원 중 600,000원 남음")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "첫 지출 기록하기" }));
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
    expect(screen.getByText("예산 600,000원 중 569,500원 남음")).toBeVisible();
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
