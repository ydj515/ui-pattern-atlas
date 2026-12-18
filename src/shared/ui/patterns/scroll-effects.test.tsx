import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ScrollBackgroundColorDemo } from "@/entities/pattern/catalog/scroll-background-color/ScrollBackgroundColorDemo";
import { ScrollLinkedZoomDemo } from "@/entities/pattern/catalog/scroll-linked-zoom/ScrollLinkedZoomDemo";
import { ScrollScrubDemo } from "@/entities/pattern/catalog/scroll-video-scrubbing/ScrollScrubDemo";
import { ScrollTextFillDemo } from "@/entities/pattern/catalog/scroll-text-fill/ScrollTextFillDemo";
import { StackingCardsDemo } from "@/entities/pattern/catalog/stacking-cards/StackingCardsDemo";
import { backgroundAt } from "@/shared/ui/patterns/scroll-background-color/ScrollBackgroundColor";
import { coverDepth } from "@/shared/ui/patterns/stacking-cards/StackingCards";
import { wordFill } from "@/shared/ui/patterns/scroll-text-fill/ScrollTextFill";
import { frameAt } from "@/shared/ui/patterns/scroll-video-scrubbing/ScrollScrub";

const originalMatchMedia = window.matchMedia;

beforeEach(() => {
  // Run each scheduled frame right away so a scroll event updates the style synchronously.
  vi.spyOn(window, "requestAnimationFrame").mockImplementation((callback) => {
    callback(0);
    return 0;
  });
});

afterEach(() => {
  vi.restoreAllMocks();
  window.matchMedia = originalMatchMedia;
});

function reduceMotion() {
  window.matchMedia = (query: string) =>
    ({
      ...originalMatchMedia(query),
      matches: query.includes("prefers-reduced-motion: reduce"),
    }) as MediaQueryList;
}

function scrollRegion(region: HTMLElement, top: number) {
  region.scrollTop = top;
  fireEvent.scroll(region);
}

async function expectKeyboardFocusable(name: string) {
  const user = userEvent.setup();
  await user.tab();
  expect(screen.getByRole("region", { name })).toHaveFocus();
}

describe("ScrollLinkedZoom", () => {
  it("shrinks the poster into place as the page scrolls", async () => {
    render(<ScrollLinkedZoomDemo />);
    const region = screen.getByRole("region", { name: "빛과 그림자 사진전" });
    const zoom = screen.getByRole("img", { name: "빛과 그림자 사진전 포스터" }).parentElement!;
    expect(zoom).toHaveStyle({ transform: "scale(2.4)" });
    scrollRegion(region, 120);
    expect(zoom.style.transform).toBe("scale(1.7)");
    scrollRegion(region, 600);
    expect(zoom.style.transform).toBe("scale(1)");
    scrollRegion(region, 0);
    expect(zoom.style.transform).toBe("scale(2.4)");
    await expectKeyboardFocusable("빛과 그림자 사진전");
  });

  it("shows the poster at its place with reduced motion", () => {
    reduceMotion();
    render(<ScrollLinkedZoomDemo />);
    const zoom = screen.getByRole("img", { name: "빛과 그림자 사진전 포스터" }).parentElement!;
    expect(zoom.style.transform).toBe("scale(1)");
  });
});

describe("StackingCards", () => {
  it("counts how many cards have slid over each card", () => {
    expect(coverDepth(0, 0, 4, 174)).toBe(0);
    expect(coverDepth(87, 0, 4, 174)).toBe(0.5);
    expect(coverDepth(174 * 3, 0, 4, 174)).toBe(3);
    expect(coverDepth(174 * 9, 1, 4, 174)).toBe(2);
    expect(coverDepth(174 * 3, 3, 4, 174)).toBe(0);
  });

  it("shrinks and dims the cards that the next ones cover", async () => {
    render(<StackingCardsDemo />);
    const region = screen.getByRole("region", { name: "모임통장 기능 소개" });
    const cards = screen.getAllByRole("listitem");
    expect(cards).toHaveLength(4);
    expect(cards[0]!.style.transform).toBe("");
    scrollRegion(region, 174);
    expect(cards[0]!.style.transform).toBe("scale(0.95)");
    expect((cards[0]!.lastElementChild as HTMLElement).style.opacity).toBe("0.25");
    expect(cards[1]!.style.transform).toBe("");
    scrollRegion(region, 348);
    expect(cards[0]!.style.transform).toBe("scale(0.9)");
    expect(cards[1]!.style.transform).toBe("scale(0.95)");
    expect(cards[3]!.style.transform).toBe("");
    expect(cards[0]).toHaveTextContent("회비 자동으로 모으기");
    await expectKeyboardFocusable("모임통장 기능 소개");
  });

  it("keeps every card full size with reduced motion", () => {
    reduceMotion();
    render(<StackingCardsDemo />);
    const region = screen.getByRole("region", { name: "모임통장 기능 소개" });
    scrollRegion(region, 348);
    for (const card of screen.getAllByRole("listitem")) expect(card.style.transform).toBe("");
  });
});

describe("ScrollBackgroundColor", () => {
  it("mixes the colours of the sections on either side", () => {
    const colors = ["#000000", "#ffffff", "#ff0000"];
    expect(backgroundAt(colors, 0)).toBe("rgb(0, 0, 0)");
    expect(backgroundAt(colors, 0.5)).toBe("rgb(128, 128, 128)");
    expect(backgroundAt(colors, 1.5)).toBe("rgb(255, 128, 128)");
    expect(backgroundAt(colors, 7)).toBe("rgb(255, 0, 0)");
    expect(backgroundAt(colors, 0.4, true)).toBe("rgb(0, 0, 0)");
    expect(backgroundAt(colors, 0.6, true)).toBe("rgb(255, 255, 255)");
  });

  it("blends the menu background from season to season", async () => {
    render(<ScrollBackgroundColorDemo />);
    const region = screen.getByRole("region", { name: "계절 메뉴" });
    expect(region.style.backgroundColor).toBe("rgb(255, 228, 230)");
    scrollRegion(region, 144);
    expect(region.style.backgroundColor).toBe("rgb(255, 233, 222)");
    scrollRegion(region, 288);
    expect(region.style.backgroundColor).toBe("rgb(255, 237, 213)");
    scrollRegion(region, 288 * 3);
    expect(region.style.backgroundColor).toBe("rgb(224, 242, 254)");
    expect(screen.getByRole("heading", { name: "유자차" })).toBeInTheDocument();
    await expectKeyboardFocusable("계절 메뉴");
  });

  it("switches colours section by section with reduced motion", () => {
    reduceMotion();
    render(<ScrollBackgroundColorDemo />);
    const region = screen.getByRole("region", { name: "계절 메뉴" });
    scrollRegion(region, 100);
    expect(region.style.backgroundColor).toBe("rgb(255, 228, 230)");
    scrollRegion(region, 200);
    expect(region.style.backgroundColor).toBe("rgb(255, 237, 213)");
  });
});

describe("ScrollScrub", () => {
  it("maps the scroll position to a frame", () => {
    expect(frameAt(0, 480, 96)).toBe(0);
    expect(frameAt(240, 480, 96)).toBe(48);
    expect(frameAt(999, 480, 96)).toBe(95);
    expect(frameAt(0, 480, 96, 4)).toBe(24);
    expect(frameAt(130, 480, 96, 4)).toBe(48);
    expect(frameAt(480, 480, 96, 4)).toBe(95);
  });

  it("plays the lamp assembly to the point the scroll reaches", async () => {
    render(<ScrollScrubDemo />);
    const region = screen.getByRole("region", { name: "무드 스탠드 조립 영상" });
    expect(screen.getByText("받침 놓기")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByText("0.0초 / 4.0초")).toBeInTheDocument();
    expect(screen.getByText("프레임 1/96")).toBeInTheDocument();
    scrollRegion(region, 200);
    expect(screen.getByText("기둥 끼우기")).toBeInTheDocument();
    expect(screen.getByText("1.7초 / 4.0초")).toBeInTheDocument();
    expect(screen.getByText("프레임 41/96")).toBeInTheDocument();
    scrollRegion(region, 480);
    expect(screen.getByText("불 켜기")).toBeInTheDocument();
    expect(screen.getByText("4.0초 / 4.0초")).toBeInTheDocument();
    scrollRegion(region, 0);
    expect(screen.getByText("받침 놓기")).toBeInTheDocument();
    await expectKeyboardFocusable("무드 스탠드 조립 영상");
  });

  it("jumps between finished steps with reduced motion", () => {
    reduceMotion();
    render(<ScrollScrubDemo />);
    const region = screen.getByRole("region", { name: "무드 스탠드 조립 영상" });
    expect(screen.getByText("받침 놓기")).toBeInTheDocument();
    expect(screen.getByText("프레임 25/96")).toBeInTheDocument();
    scrollRegion(region, 130);
    expect(screen.getByText("기둥 끼우기")).toBeInTheDocument();
    expect(screen.getByText("프레임 49/96")).toBeInTheDocument();
  });
});

describe("ScrollTextFill", () => {
  const TEXT =
    "매일 새벽 다섯 시, 망원동 골목에서 첫 반죽을 시작합니다. 오늘 구운 빵은 오늘만 팝니다.";
  const DIM = "rgb(120, 113, 108)";
  const FILLED = "rgb(255, 251, 235)";

  it("fills each word in turn", () => {
    expect(wordFill(0, 0, 10)).toBe(0);
    expect(wordFill(0.25, 2, 10)).toBe(0.5);
    expect(wordFill(0.5, 2, 10)).toBe(1);
    expect(wordFill(0.5, 7, 10)).toBe(0);
  });

  it("colours the words from the start as the reader scrolls", async () => {
    render(<ScrollTextFillDemo />);
    const region = screen.getByRole("region", { name: "빵집 이야기" });
    expect(screen.getByText(TEXT)).toHaveClass("sr-only");
    const words = () => [...region.querySelectorAll<HTMLElement>("[aria-hidden] > span")];
    expect(words()).toHaveLength(14);
    expect(words()[0]!.style.color).toBe(DIM);
    scrollRegion(region, 180);
    expect(words()[6]!.style.color).toBe(FILLED);
    expect(words()[7]!.style.color).toBe(DIM);
    scrollRegion(region, 360);
    expect(words().every((word) => word.style.color === FILLED)).toBe(true);
    await expectKeyboardFocusable("빵집 이야기");
  });

  it("shows the passage filled with reduced motion", () => {
    reduceMotion();
    const { container } = render(<ScrollTextFillDemo />);
    const words = [...container.querySelectorAll<HTMLElement>("[aria-hidden] > span")];
    expect(words.every((word) => word.style.color === FILLED)).toBe(true);
  });
});
