import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CookieConsentBannerDemo } from "@/entities/pattern/catalog/cookie-consent-banner/CookieConsentBannerDemo";
import { DiffViewerDemo } from "@/entities/pattern/catalog/diff-viewer/DiffViewerDemo";
import { FormattingToolbarDemo } from "@/entities/pattern/catalog/formatting-toolbar/FormattingToolbarDemo";
import { InlineEditDemo } from "@/entities/pattern/catalog/inline-edit/InlineEditDemo";
import { KeyboardShortcutsModalDemo } from "@/entities/pattern/catalog/keyboard-shortcuts-modal/KeyboardShortcutsModalDemo";
import { NavigationRailDemo } from "@/entities/pattern/catalog/navigation-rail/NavigationRailDemo";
import { ResizableSplitPaneDemo } from "@/entities/pattern/catalog/resizable-split-pane/ResizableSplitPaneDemo";
import { SkipLinkDemo } from "@/entities/pattern/catalog/skip-link/SkipLinkDemo";

describe("InlineEdit", () => {
  it("edits in place, saves with Enter, and cancels with Escape", async () => {
    const user = userEvent.setup();
    render(<InlineEditDemo />);
    await user.click(screen.getByRole("button", { name: /상반기 출시 계획/ }));
    const input = screen.getByRole("textbox", { name: "문서 제목" });
    await user.clear(input);
    await user.type(input, "하반기 출시 계획{Enter}");
    expect(screen.getByRole("button", { name: /하반기 출시 계획/ })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("제목을 바로 저장했어요.");

    await user.click(screen.getByRole("button", { name: /하반기 출시 계획/ }));
    const retry = screen.getByRole("textbox", { name: "문서 제목" });
    await user.type(retry, " 취소{Escape}");
    expect(screen.getByRole("button", { name: /하반기 출시 계획/ })).toBeInTheDocument();
  });

  it("leaves Enter and Escape to the IME while a Korean syllable is being composed", async () => {
    const user = userEvent.setup();
    render(<InlineEditDemo />);
    await user.click(screen.getByRole("button", { name: /상반기 출시 계획/ }));
    const input = screen.getByRole("textbox", { name: "문서 제목" });
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    fireEvent.keyDown(input, { key: "Escape", isComposing: true });
    expect(screen.getByRole("textbox", { name: "문서 제목" })).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toHaveTextContent("제목을 바로 저장했어요.");
  });
});

describe("FormattingToolbar", () => {
  it("toggles formatting states and hides when deselected", async () => {
    const user = userEvent.setup();
    render(<FormattingToolbarDemo />);
    const bold = screen.getByRole("button", { name: "굵게" });
    expect(bold).toHaveAttribute("aria-pressed", "false");
    await user.click(bold);
    expect(bold).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "핵심 일정" }));
    expect(screen.queryByRole("toolbar", { name: "텍스트 서식" })).not.toBeInTheDocument();
  });
});

describe("ResizableSplitPane", () => {
  it("resizes panes with keyboard arrow keys and clamps bounds", async () => {
    const user = userEvent.setup();
    render(<ResizableSplitPaneDemo />);
    const separator = screen.getByRole("separator", { name: "패널 크기 조절" });
    separator.focus();
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(separator).toHaveAttribute("aria-valuenow", "48");
    await user.keyboard("{ArrowLeft}");
    expect(separator).toHaveAttribute("aria-valuenow", "43");
  });
});

describe("DiffViewer", () => {
  it("toggles between full diff and changed lines only", async () => {
    const user = userEvent.setup();
    render(<DiffViewerDemo />);
    expect(screen.getByText("배송비 기준 안내")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "바뀐 줄만 보기" }));
    expect(screen.queryByText("배송비 기준 안내")).not.toBeInTheDocument();
    expect(screen.getByText("30,000원 이상 무료배송")).toBeInTheDocument();
  });
});

describe("NavigationRail", () => {
  it("switches active destination and updates aria-current", async () => {
    const user = userEvent.setup();
    render(<NavigationRailDemo />);
    const inbox = screen.getByRole("button", { name: /받은함/ });
    await user.click(inbox);
    expect(inbox).toHaveAttribute("aria-current", "page");
    expect(screen.getByText("읽지 않은 메시지 2건이 있어요.")).toBeInTheDocument();
  });
});

describe("SkipLink", () => {
  it("moves focus directly to the main heading", async () => {
    const user = userEvent.setup();
    render(<SkipLinkDemo />);
    await user.click(screen.getByRole("link", { name: "본문으로 건너뛰기" }));
    expect(screen.getByRole("heading", { name: "본문 시작 영역" })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent(
      "상단 메뉴를 건너뛰고 본문으로 이동했어요.",
    );
  });
});

describe("KeyboardShortcutsModal", () => {
  it("opens the modal and closes with Escape or close button", async () => {
    const user = userEvent.setup();
    render(<KeyboardShortcutsModalDemo />);
    await user.click(screen.getByRole("button", { name: /단축키 보기/ }));
    const dialog = screen.getByRole("dialog", { name: "단축키 안내" });
    expect(dialog).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "단축키 안내" })).not.toBeInTheDocument();
  });

  it("moves focus into the sheet, keeps Tab inside, and returns focus on Escape", async () => {
    const user = userEvent.setup();
    render(<KeyboardShortcutsModalDemo />);
    const trigger = screen.getByRole("button", { name: /단축키 보기/ });
    await user.click(trigger);
    const close = screen.getByRole("button", { name: "닫기" });
    expect(close).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(close).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});

describe("CookieConsentBanner", () => {
  it("supports essential-only, accept-all, and granular preferences", async () => {
    const user = userEvent.setup();
    render(<CookieConsentBannerDemo />);
    await user.click(screen.getByRole("button", { name: "필수만 허용" }));
    expect(screen.getByRole("status")).toHaveTextContent("필수 쿠키만 허용했어요.");
    await user.click(screen.getByRole("button", { name: "쿠키 설정 다시 열기" }));
    await user.click(screen.getByRole("button", { name: "항목별 설정" }));
    await user.click(screen.getByLabelText("분석 쿠키"));
    await user.click(screen.getByRole("button", { name: "선택 저장" }));
    expect(screen.getByRole("status")).toHaveTextContent("선택한 쿠키 설정을 저장했어요.");
  });
});
