import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { CardStackDemo } from "@/entities/pattern/catalog/card-stack-hover/CardStackDemo";
import { FlipCardDemo } from "@/entities/pattern/catalog/card-flip/FlipCardDemo";
import { ChartMorphDemo } from "@/entities/pattern/catalog/chart-morph/ChartMorphDemo";
import { FilterReflowDemo } from "@/entities/pattern/catalog/filter-reflow/FilterReflowDemo";
import { FloatingCardsDemo } from "@/entities/pattern/catalog/floating-cards/FloatingCardsDemo";

let stubbed = false;

afterEach(() => {
  vi.restoreAllMocks();
  if (stubbed) {
    // @ts-expect-error jsdom has no Web Animations API; remove the stubs again.
    delete Element.prototype.animate;
    // @ts-expect-error see above
    delete Element.prototype.getAnimations;
    stubbed = false;
  }
});

describe("FlipCard", () => {
  it("turns over from the keyboard and hides the face that is turned away", async () => {
    const user = userEvent.setup();
    render(<FlipCardDemo />);
    const card = screen.getByRole("region", { name: "단어 카드" });
    const front = within(card).getByText("resilience").parentElement!;
    const back = within(card).getByText("회복력").parentElement!.parentElement!;
    expect(back).toHaveAttribute("aria-hidden", "true");
    expect(back).toHaveAttribute("inert");
    expect(front.parentElement).not.toHaveAttribute("aria-hidden");

    await user.tab();
    const button = screen.getByRole("button", { name: "뜻 보기" });
    expect(button).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "단어 보기" })).toHaveFocus();
    expect(back).not.toHaveAttribute("aria-hidden");
    expect(back).not.toHaveAttribute("inert");
    expect(front.parentElement).toHaveAttribute("aria-hidden", "true");

    await user.keyboard(" ");
    expect(screen.getByRole("button", { name: "뜻 보기" })).toBeInTheDocument();
    expect(back).toHaveAttribute("aria-hidden", "true");
  });
});

describe("ChartMorph", () => {
  it("switches between line and bars with the arrow keys and keeps every value", async () => {
    const user = userEvent.setup();
    const { container } = render(<ChartMorphDemo />);
    const plot = screen.getByRole("img", { name: /성수 팝업 방문자/ });
    expect(plot).toHaveAccessibleName(
      "성수 팝업 방문자: 월 180명, 화 140명, 수 210명, 목 260명, 금 390명, 토 520명, 일 460명",
    );
    const line = screen.getByRole("radio", { name: "선" });
    expect(line).toBeChecked();
    const marks = () => [...container.querySelectorAll<HTMLElement>("span.bg-blue-600")];
    expect(marks()).toHaveLength(7);
    const leftBefore = marks().map((mark) => mark.style.left);
    expect(marks()[0]!.style.height).toBe("calc(0% + 10px)");

    await user.click(line);
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "막대" })).toBeChecked();
    // Each mark keeps its x centre and grows down to the baseline.
    expect(marks()[5]!.style.top).toContain("13.04");
    expect(marks()[5]!.style.height).toContain("86.95");
    expect(marks().map((mark) => mark.style.left)).not.toEqual(leftBefore);
    expect(plot).toHaveAccessibleName(/토 520명/);

    await user.keyboard("{ArrowLeft}");
    expect(line).toBeChecked();
    expect(marks()[5]!.style.height).toBe("calc(0% + 10px)");
  });
});

describe("FloatingCards", () => {
  it("keeps the headline still, hides the decorative cards and pauses on request", async () => {
    const user = userEvent.setup();
    const { container } = render(<FloatingCardsDemo />);
    expect(screen.getByRole("heading", { name: "이번 주말엔동네 공방에서" })).toBeInTheDocument();
    expect(screen.getByText("성수 가죽 공방").closest("[aria-hidden]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    const cards = () => [...container.querySelectorAll<HTMLElement>(".floating-cards-card")];
    expect(cards()).toHaveLength(6);
    expect(cards().every((card) => card.style.animationPlayState === "running")).toBe(true);

    await user.click(screen.getByRole("button", { name: "움직임 멈추기" }));
    expect(cards().every((card) => card.style.animationPlayState === "paused")).toBe(true);
    await user.click(screen.getByRole("button", { name: "움직임 재생" }));
    expect(cards().every((card) => card.style.animationPlayState === "running")).toBe(true);
  });

  it("only animates the cards when motion is welcome", () => {
    const { container } = render(<FloatingCardsDemo />);
    expect(container.querySelector("style")?.textContent).toMatch(
      /@media \(prefers-reduced-motion: no-preference\)\s*{\s*\.floating-cards-card/,
    );
  });
});

describe("FilterReflow", () => {
  it("filters with radio buttons and announces how many are left", async () => {
    const user = userEvent.setup();
    render(<FilterReflowDemo />);
    const list = screen.getByRole("list", { name: "이번 주 팝업" });
    const names = () =>
      within(list)
        .getAllByRole("listitem")
        .map((item) => item.textContent);
    expect(screen.getByRole("status")).toHaveTextContent("이번 주 팝업 6곳");
    expect(names()).toHaveLength(6);

    await user.click(screen.getByRole("radio", { name: "음식" }));
    expect(screen.getByRole("status")).toHaveTextContent("이번 주 팝업 2곳");
    expect(names()).toEqual(["베이글 하우스연남 · 음식", "젤라토 바망원 · 음식"]);

    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("radio", { name: "전시" })).toBeChecked();
    expect(names()).toEqual(["필름 사진전서울숲 · 전시", "도자기 전시한남 · 전시"]);

    await user.click(screen.getByRole("radio", { name: "전체" }));
    expect(names()).toHaveLength(6);
  });

  it("slides staying items from their old cell and fades leaving ones as hidden copies", async () => {
    const animate = stubAnimations();
    const user = userEvent.setup();
    const { container } = render(<FilterReflowDemo />);
    animate.mockClear();
    await user.click(screen.getByRole("radio", { name: "음식" }));

    const moves = animate.mock.calls.map(([frames]) => frames[0]?.transform);
    // 베이글 하우스 moves one cell left, 젤라토 바 one row up.
    expect(moves).toContain("translate(100px, 0px)");
    expect(moves).toContain("translate(0px, 80px)");
    const ghosts = container.querySelector<HTMLElement>("[aria-hidden='true'][inert]")!;
    expect(ghosts.children).toHaveLength(4);
    expect(within(ghosts).getByText("니트 마켓")).toBeInTheDocument();
  });

  it("changes the grid at once with reduced motion", async () => {
    const animate = stubAnimations();
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const user = userEvent.setup();
    const { container } = render(<FilterReflowDemo />);
    await user.click(screen.getByRole("radio", { name: "패션" }));
    expect(animate).not.toHaveBeenCalled();
    expect(container.querySelector("[aria-hidden='true'][inert]")?.children).toHaveLength(0);
    expect(screen.getByRole("status")).toHaveTextContent("이번 주 팝업 2곳");
  });
});

/** jsdom has neither layout nor the Web Animations API: lay the grid out as three 100 × 80 columns. */
function stubAnimations() {
  const animate = vi.fn<(frames: Keyframe[], options?: KeyframeAnimationOptions) => Animation>(
    () => ({ cancel: () => {}, onfinish: null }) as unknown as Animation,
  );
  Object.defineProperty(Element.prototype, "animate", { configurable: true, value: animate });
  Object.defineProperty(Element.prototype, "getAnimations", {
    configurable: true,
    value: () => [],
  });
  stubbed = true;
  const cell = (node: HTMLElement) => [...(node.parentElement?.children ?? [])].indexOf(node);
  vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return (cell(this) % 3) * 100;
  });
  vi.spyOn(HTMLElement.prototype, "offsetTop", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return Math.floor(cell(this) / 3) * 80;
  });
  return animate;
}

describe("CardStack", () => {
  it("fans the photos out on hover, focus and the touch button", async () => {
    const user = userEvent.setup();
    render(<CardStackDemo />);
    const forest = screen.getByRole("link", { name: "서울숲 산책" });
    const card = forest.closest("article")!;
    expect(card).not.toHaveAttribute("data-spread");

    fireEvent.pointerEnter(card, { pointerType: "mouse" });
    expect(card).toHaveAttribute("data-spread", "true");
    fireEvent.pointerLeave(card);
    expect(card).not.toHaveAttribute("data-spread");
    // A touch has no hover; it does not open the fan.
    fireEvent.pointerEnter(card, { pointerType: "touch" });
    expect(card).not.toHaveAttribute("data-spread");

    await user.tab();
    expect(forest).toHaveFocus();
    expect(card).toHaveAttribute("data-spread", "true");
    await user.tab();
    const spread = screen.getByRole("button", { name: "서울숲 산책 펼치기" });
    expect(spread).toHaveFocus();
    expect(card).not.toHaveAttribute("data-spread");
    await user.keyboard("{Enter}");
    expect(spread).toHaveAttribute("aria-pressed", "true");
    expect(card).toHaveAttribute("data-spread", "true");
    await user.tab();
    expect(card).toHaveAttribute("data-spread", "true");

    await user.click(screen.getByRole("link", { name: "한강 야경" }));
    expect(screen.getByRole("status")).toHaveTextContent("‘한강 야경’ 앨범을 열었어요");
  });
});
