import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AttendanceCheckDemo } from "@/entities/pattern/catalog/attendance-check/AttendanceCheckDemo";
import { LeaderboardDemo } from "@/entities/pattern/catalog/leaderboard/LeaderboardDemo";
import { LevelProgressDemo } from "@/entities/pattern/catalog/level-progress/LevelProgressDemo";
import { PrizeWheelDemo } from "@/entities/pattern/catalog/prize-wheel/PrizeWheelDemo";
import { ReferralRewardDemo } from "@/entities/pattern/catalog/referral-reward/ReferralRewardDemo";
import { BookingConfirmationDemo } from "@/entities/pattern/catalog/booking-confirmation/BookingConfirmationDemo";
import { GuestSelectorDemo } from "@/entities/pattern/catalog/guest-selector/GuestSelectorDemo";
import { PauseSubscriptionDemo } from "@/entities/pattern/catalog/pause-subscription/PauseSubscriptionDemo";
import { StaySearchBarDemo } from "@/entities/pattern/catalog/stay-search-bar/StaySearchBarDemo";
import { WelcomeBackDemo } from "@/entities/pattern/catalog/welcome-back/WelcomeBackDemo";
import { ScratchCardDemo } from "@/entities/pattern/catalog/scratch-card/ScratchCardDemo";
import { AudioPlayerDemo } from "@/entities/pattern/catalog/audio-player/AudioPlayerDemo";
import { AutoplayNextDemo } from "@/entities/pattern/catalog/autoplay-next/AutoplayNextDemo";
import { CaptionSettingsDemo } from "@/entities/pattern/catalog/caption-settings/CaptionSettingsDemo";
import { MessageGroupingDemo } from "@/entities/pattern/catalog/message-grouping/MessageGroupingDemo";
import { MessageReplyDemo } from "@/entities/pattern/catalog/message-reply/MessageReplyDemo";
import { MessageRetryDemo } from "@/entities/pattern/catalog/message-retry/MessageRetryDemo";
import { PinnedMessageDemo } from "@/entities/pattern/catalog/pinned-message/PinnedMessageDemo";
import { TypingIndicatorDemo } from "@/entities/pattern/catalog/typing-indicator/TypingIndicatorDemo";
import { UnreadCountDemo } from "@/entities/pattern/catalog/unread-count/UnreadCountDemo";
import { MiniPlayerDemo } from "@/entities/pattern/catalog/mini-player/MiniPlayerDemo";
import { PlaybackSpeedDemo } from "@/entities/pattern/catalog/playback-speed/PlaybackSpeedDemo";
import { SeekPreviewDemo } from "@/entities/pattern/catalog/seek-preview/SeekPreviewDemo";
import { VideoControlsDemo } from "@/entities/pattern/catalog/video-controls/VideoControlsDemo";
import { PhoneVerificationDemo } from "@/entities/pattern/catalog/phone-verification/PhoneVerificationDemo";
import { PinPadDemo } from "@/entities/pattern/catalog/pin-pad/PinPadDemo";
import { RecipientAccountDemo } from "@/entities/pattern/catalog/recipient-account/RecipientAccountDemo";
import { SecureKeypadDemo } from "@/entities/pattern/catalog/secure-keypad/SecureKeypadDemo";
import { TransactionHistoryDemo } from "@/entities/pattern/catalog/transaction-history/TransactionHistoryDemo";
import { TransferAmountDemo } from "@/entities/pattern/catalog/transfer-amount/TransferAmountDemo";
import { ActivityFeedDemo } from "@/entities/pattern/catalog/activity-feed/ActivityFeedDemo";
import { ComparisonTableDemo } from "@/entities/pattern/catalog/comparison-table/ComparisonTableDemo";
import { EmojiPickerDemo } from "@/entities/pattern/catalog/emoji-picker/EmojiPickerDemo";
import { GridListToggleDemo } from "@/entities/pattern/catalog/grid-list-toggle/GridListToggleDemo";
import { MenubarDemo } from "@/entities/pattern/catalog/menubar/MenubarDemo";
import { PhoneInputDemo } from "@/entities/pattern/catalog/phone-input/PhoneInputDemo";
import { SpeedDialDemo } from "@/entities/pattern/catalog/speed-dial/SpeedDialDemo";
import { TransferListDemo } from "@/entities/pattern/catalog/transfer-list/TransferListDemo";
import { ButtonGroupDemo } from "@/entities/pattern/catalog/button-group/ButtonGroupDemo";
import { CascaderDemo } from "@/entities/pattern/catalog/cascader/CascaderDemo";
import { DividerDemo } from "@/entities/pattern/catalog/divider/DividerDemo";
import { ExpandableRowDemo } from "@/entities/pattern/catalog/expandable-row/ExpandableRowDemo";
import { FooterDemo } from "@/entities/pattern/catalog/footer/FooterDemo";
import { InputGroupDemo } from "@/entities/pattern/catalog/input-group/InputGroupDemo";
import { KbdDemo } from "@/entities/pattern/catalog/kbd/KbdDemo";
import { MeterDemo } from "@/entities/pattern/catalog/meter/MeterDemo";
import { RadioCardDemo } from "@/entities/pattern/catalog/radio-card/RadioCardDemo";
import { RelativeTimeDemo } from "@/entities/pattern/catalog/relative-time/RelativeTimeDemo";

describe("basic components added after v1", () => {
  it("divider turns the lines between menu groups off and on", async () => {
    const user = userEvent.setup();
    render(<DividerDemo />);
    expect(screen.getAllByRole("separator")).toHaveLength(2);
    await user.click(screen.getByRole("checkbox", { name: "구분선 보기" }));
    expect(screen.queryAllByRole("separator")).toHaveLength(0);
  });

  it("kbd shortcut toggles bold and presses the keys", () => {
    render(<KbdDemo />);
    const note = screen.getByRole("textbox", { name: "메모" });
    const bold = screen.getByRole("button", { name: "굵게" });
    expect(bold).toHaveAttribute("aria-keyshortcuts", "Control+B");
    expect(screen.getByText("Ctrl")).toBeInTheDocument();
    fireEvent.keyDown(note, { key: "b", ctrlKey: true });
    expect(note).toHaveClass("font-bold");
    expect(bold).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyUp(note, { key: "b" });
    fireEvent.keyDown(note, { key: "x", ctrlKey: true });
    expect(note).toHaveClass("font-bold");
    fireEvent.click(bold);
    expect(note).not.toHaveClass("font-bold");
  });

  it("relative time reads from now and shows the exact time on tap", async () => {
    const user = userEvent.setup();
    render(<RelativeTimeDemo />);
    expect(screen.getByRole("button", { name: "방금 전" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "어제" })).toBeInTheDocument();
    const fiveMinutes = screen.getByRole("button", { name: "5분 전" });
    await user.click(fiveMinutes);
    expect(fiveMinutes).toHaveTextContent("12월 3일 오후 2:55");
    expect(fiveMinutes).toHaveAttribute("aria-pressed", "true");
    await user.click(fiveMinutes);
    expect(fiveMinutes).toHaveTextContent("5분 전");
  });

  it("meter warns near the limit and frees space again", async () => {
    const user = userEvent.setup();
    render(<MeterDemo />);
    const meter = screen.getByRole("meter", { name: "저장 공간" });
    expect(meter).toHaveAttribute("aria-valuetext", "20GB 중 14GB 사용");
    await user.click(screen.getByRole("button", { name: "사진 올리기" }));
    expect(meter).toHaveAttribute("aria-valuenow", "18");
    expect(screen.getByRole("status")).toHaveTextContent("공간이 거의 찼어요");
    expect(screen.getByRole("button", { name: "사진 올리기" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "휴지통 비우기" }));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("radio cards change the next charge", async () => {
    const user = userEvent.setup();
    render(<RadioCardDemo />);
    expect(screen.getByText("다음 결제 9,900원")).toBeInTheDocument();
    await user.click(screen.getByRole("radio", { name: /연간/ }));
    expect(screen.getByRole("radio", { name: /연간/ })).toBeChecked();
    expect(screen.getByText("다음 결제 99,000원")).toBeInTheDocument();
  });

  it("cascader opens the next column and closes on the last pick", async () => {
    const user = userEvent.setup();
    render(<CascaderDemo />);
    const trigger = screen.getByRole("button", { name: "배송 지역 시·도를 고르세요" });
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "서울" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "서울" }));
    expect(screen.getByRole("group", { name: "구·군" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "강남구" })).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("button", { name: "마포구" })).toHaveFocus();
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("button", { name: "서울" })).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowRight}");
    expect(screen.getByRole("button", { name: "성남시" })).toHaveFocus();
    await user.keyboard("{ArrowUp}{Enter}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAccessibleName("배송 지역 경기 고양시");
    expect(trigger).toHaveFocus();

    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    await user.click(document.body);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("input group keeps the unit outside the typed value", async () => {
    const user = userEvent.setup();
    render(<InputGroupDemo />);
    const price = screen.getByRole("textbox", { name: "판매 가격" });
    await user.type(price, "012000");
    expect(price).toHaveValue("12,000");
    expect(price).toHaveAccessibleDescription("원");
    expect(screen.getByRole("textbox", { name: "상품 링크" })).toHaveAccessibleDescription(
      "https://",
    );
    await user.clear(price);
    expect(price).toHaveValue("");
  });

  it("button group moves between months and back to today", async () => {
    const user = userEvent.setup();
    render(<ButtonGroupDemo />);
    expect(screen.getByRole("group", { name: "달 이동" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "다음 달" }));
    expect(screen.getByRole("heading")).toHaveTextContent("2027년 1월");
    await user.click(screen.getByRole("button", { name: "이전 달" }));
    await user.click(screen.getByRole("button", { name: "이전 달" }));
    expect(screen.getByRole("heading")).toHaveTextContent("2026년 11월");
    await user.click(screen.getByRole("button", { name: "오늘" }));
    expect(screen.getByRole("heading")).toHaveTextContent("2026년 12월");
  });

  it("footer folds the business details and keeps links in the page", async () => {
    const user = userEvent.setup();
    render(<FooterDemo />);
    const toggle = screen.getByRole("button", { name: "사업자 정보" });
    expect(screen.getByText("아틀라스 주식회사")).not.toBeVisible();
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("아틀라스 주식회사")).toBeVisible();
    const footer = screen.getByRole("contentinfo");
    await user.click(within(footer).getByRole("link", { name: "이용약관" }));
    expect(window.location.hash).toBe("");
  });

  it("expandable rows open their details one by one", async () => {
    const user = userEvent.setup();
    render(<ExpandableRowDemo />);
    const first = screen.getByRole("button", { name: "12월 1일 주문 상세" });
    expect(screen.getByText("무선 마우스 1개 · 마우스 패드 1개")).not.toBeVisible();
    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("무선 마우스 1개 · 마우스 패드 1개")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "11월 9일 주문 상세" }));
    expect(screen.getByText("교환 접수")).toBeVisible();
    await user.click(first);
    expect(first).toHaveAttribute("aria-expanded", "false");
  });
});

describe("more basic components added after v1", () => {
  it("transfer list moves ticked people across and back", async () => {
    const user = userEvent.setup();
    render(<TransferListDemo />);
    const chosen = screen.getByRole("group", { name: "알림 받을 사람 1" });
    expect(screen.getByRole("button", { name: "고른 사람 추가" })).toBeDisabled();
    await user.click(screen.getByRole("checkbox", { name: "이도윤" }));
    await user.click(screen.getByRole("checkbox", { name: "박서연" }));
    await user.click(screen.getByRole("button", { name: "고른 사람 추가" }));
    expect(within(chosen).getAllByRole("checkbox")).toHaveLength(3);
    expect(screen.getByRole("group", { name: "전체 멤버 2" })).toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "김하늘" }));
    await user.click(screen.getByRole("checkbox", { name: "김하늘" }));
    await user.click(screen.getByRole("checkbox", { name: "김하늘" }));
    await user.click(screen.getByRole("button", { name: "고른 사람 빼기" }));
    expect(screen.getByRole("group", { name: "알림 받을 사람 2" })).toBeInTheDocument();
  });

  it("phone input groups the number and stores it in E.164", async () => {
    const user = userEvent.setup();
    render(<PhoneInputDemo />);
    const number = screen.getByRole("textbox", { name: "휴대폰 번호" });
    expect(screen.getByText("저장되는 값: -")).toBeInTheDocument();
    await user.type(number, "010-1234-56789");
    expect(number).toHaveValue("010-1234-5678");
    expect(screen.getByText("저장되는 값: +821012345678")).toBeInTheDocument();
    await user.selectOptions(screen.getByRole("combobox", { name: "국가 번호" }), "US");
    expect(number).toHaveValue("");
    await user.type(number, "4155550132");
    expect(number).toHaveValue("415-555-0132");
    expect(screen.getByText("저장되는 값: +14155550132")).toBeInTheDocument();
  });

  it("emoji picker searches, switches categories and inserts the pick", async () => {
    const user = userEvent.setup();
    render(<EmojiPickerDemo />);
    const toggle = screen.getByRole("button", { name: "이모지" });
    await user.click(toggle);
    expect(screen.getByRole("dialog", { name: "이모지 선택" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "날씨" }));
    expect(screen.getByRole("button", { name: "날씨" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "해" }));
    expect(screen.getByRole("textbox", { name: "댓글" })).toHaveValue("좋은 아침이에요 ☀️");
    expect(screen.getByRole("textbox", { name: "댓글" })).toHaveFocus();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(toggle);
    await user.type(screen.getByRole("searchbox", { name: "이모지 검색" }), "고양");
    expect(screen.getByRole("button", { name: "고양이" })).toBeInTheDocument();
    expect(screen.queryByRole("group", { name: "분류" })).not.toBeInTheDocument();
    await user.type(screen.getByRole("searchbox", { name: "이모지 검색" }), "없는말");
    expect(screen.getByText("맞는 이모지가 없어요")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("speed dial fans out actions and folds back", async () => {
    const user = userEvent.setup();
    render(<SpeedDialDemo />);
    const main = screen.getByRole("button", { name: "만들기" });
    await user.click(main);
    expect(main).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: /글쓰기/ })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: /사진 올리기/ }));
    expect(screen.getByRole("status")).toHaveTextContent("사진 올리기를 열었어요");
    expect(main).toHaveFocus();
    await user.click(main);
    await user.keyboard("{Escape}");
    expect(main).toHaveAttribute("aria-expanded", "false");
    await user.click(main);
    await user.click(main);
    expect(main).toHaveAttribute("aria-expanded", "false");
  });

  it("menubar opens menus, switches on hover and by keys, and runs commands", async () => {
    const user = userEvent.setup();
    render(<MenubarDemo />);
    const file = screen.getByRole("menuitem", { name: "파일" });
    const edit = screen.getByRole("menuitem", { name: "편집" });
    await user.click(file);
    expect(screen.getByRole("menu", { name: "파일" })).toBeInTheDocument();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "새 문서" })).toHaveFocus();
    await user.hover(edit);
    expect(screen.getByRole("menu", { name: "편집" })).toBeInTheDocument();
    await user.click(screen.getByRole("menuitem", { name: /복사/ }));
    expect(screen.getByRole("status")).toHaveTextContent("복사했어요");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();

    edit.focus();
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "확대" })).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowUp}{Enter}");
    expect(screen.getByText("배율 110%")).toBeInTheDocument();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("menu", { name: "편집" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await user.keyboard("{ArrowLeft}");
    expect(file).toHaveFocus();
    await user.click(file);
    await user.keyboard("{ArrowLeft}");
    expect(screen.getByRole("menu", { name: "보기" })).toBeInTheDocument();
    await user.click(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    await user.click(file);
    await user.click(file);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("grid / list toggle switches the layout of the same products", async () => {
    const user = userEvent.setup();
    render(<GridListToggleDemo />);
    const list = screen.getByRole("button", { name: "목록으로 보기" });
    expect(screen.getByRole("button", { name: "격자로 보기" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getAllByRole("listitem")[0]).toHaveClass("rounded-lg");
    await user.click(list);
    expect(list).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("listitem")[0]).toHaveClass("flex");
  });

  it("comparison table hides rows that match across products", async () => {
    const user = userEvent.setup();
    render(<ComparisonTableDemo />);
    expect(screen.getAllByRole("rowheader")).toHaveLength(6);
    await user.click(screen.getByRole("checkbox", { name: "차이점만 보기" }));
    expect(screen.getAllByRole("rowheader").map((header) => header.textContent)).toEqual([
      "가격",
      "배터리",
      "노이즈 캔슬링",
    ]);
  });

  it("activity feed adds new activity on request and focuses it", async () => {
    const user = userEvent.setup();
    render(<ActivityFeedDemo />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "새 활동 1개" }));
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[0]).toHaveTextContent("김하늘님이 '3분기 보고서'를 공유했어요");
    expect(items[0]).toHaveFocus();
    expect(screen.queryByRole("button", { name: /새 활동/ })).not.toBeInTheDocument();
  });
});

describe("money and verification", () => {
  it("pin pad fills six digits, deletes one and confirms", async () => {
    const user = userEvent.setup();
    render(<PinPadDemo />);
    for (const digit of ["1", "2", "3"])
      await user.click(screen.getByRole("button", { name: digit }));
    expect(screen.getByText("6자리 중 3자리 입력")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "지우기" }));
    expect(screen.getByText("6자리 중 2자리 입력")).toBeInTheDocument();
    for (const digit of ["3", "4", "5", "6"])
      await user.click(screen.getByRole("button", { name: digit }));
    expect(screen.getByRole("status")).toHaveTextContent("확인됐어요");
    expect(screen.getByRole("button", { name: "1" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "다시 입력" }));
    expect(screen.getByText("6자리 중 0자리 입력")).toBeInTheDocument();
  });

  it("secure keypad reshuffles the digits and takes four", async () => {
    const user = userEvent.setup();
    render(<SecureKeypadDemo />);
    const order = () =>
      screen
        .getAllByRole("button")
        .map((button) => button.textContent)
        .filter((text) => /^\d$/.test(text ?? ""));
    const first = order();
    expect(first).toHaveLength(10);
    await user.click(screen.getByRole("button", { name: "재배열" }));
    expect(order()).not.toEqual(first);
    expect(order().toSorted()).toEqual(first.toSorted());
    for (const digit of ["1", "5", "0", "9"])
      await user.click(screen.getByRole("button", { name: digit }));
    expect(screen.getByRole("status")).toHaveTextContent("입력됐어요");
  });

  it("phone verification sends a code and checks it", async () => {
    const user = userEvent.setup();
    render(<PhoneVerificationDemo />);
    const send = screen.getByRole("button", { name: "인증번호 받기" });
    expect(send).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "KT" }));
    await user.type(screen.getByRole("textbox", { name: "휴대폰 번호" }), "01012345678");
    expect(screen.getByRole("textbox", { name: "휴대폰 번호" })).toHaveValue("010-1234-5678");
    await user.click(send);
    expect(screen.getByText("남은 시간 3:00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "다시 받기" })).toBeInTheDocument();
    const code = screen.getByRole("textbox", { name: "인증번호" });
    await user.type(code, "111111");
    await user.click(screen.getByRole("button", { name: "확인" }));
    expect(screen.getByRole("status")).toHaveTextContent("인증번호가 맞지 않아요");
    await user.clear(code);
    await user.type(code, "123456");
    await user.click(screen.getByRole("button", { name: "확인" }));
    expect(screen.getByRole("status")).toHaveTextContent("본인인증이 끝났어요");
  });

  it("phone verification asks for a new code once the number changes", async () => {
    const user = userEvent.setup();
    render(<PhoneVerificationDemo />);
    await user.click(screen.getByRole("radio", { name: "KT" }));
    const phone = screen.getByRole("textbox", { name: "휴대폰 번호" });
    await user.type(phone, "01012345678");
    await user.click(screen.getByRole("button", { name: "인증번호 받기" }));
    await user.type(phone, "{Backspace}");
    expect(screen.queryByRole("textbox", { name: "인증번호" })).toBeNull();
    await user.type(phone, "9");
    await user.click(screen.getByRole("radio", { name: "SKT" }));
    expect(screen.queryByRole("textbox", { name: "인증번호" })).toBeNull();
    expect(screen.getByRole("button", { name: "인증번호 받기" })).toBeEnabled();
  });

  it("transfer amount adds quick amounts, reads them and warns past the balance", async () => {
    const user = userEvent.setup();
    render(<TransferAmountDemo />);
    const field = screen.getByRole("textbox", { name: "보낼 금액" });
    await user.click(screen.getByRole("button", { name: "+10만" }));
    await user.click(screen.getByRole("button", { name: "+5만" }));
    expect(field).toHaveValue("150,000");
    expect(field).toHaveAccessibleDescription("15만 원");
    await user.click(screen.getByRole("button", { name: "보내기" }));
    expect(screen.getAllByRole("status")[1]).toHaveTextContent("보낼 금액 15만 원");
    await user.click(screen.getByRole("button", { name: "+10만" }));
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("잔액보다 많아요")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "보내기" })).toBeDisabled();
    await user.clear(field);
    await user.type(field, "1234567");
    expect(field).toHaveAccessibleDescription(/123만 4,567원/);
  });

  it("recipient account shows the holder before going on", async () => {
    const user = userEvent.setup();
    render(<RecipientAccountDemo />);
    const next = screen.getByRole("button", { name: "다음" });
    await user.type(screen.getByRole("textbox", { name: "계좌번호" }), "0001112222");
    await user.click(screen.getByRole("radio", { name: "누리은행" }));
    expect(screen.getByText("계좌를 찾을 수 없어요")).toBeInTheDocument();
    expect(next).toBeDisabled();
    await user.click(screen.getByRole("button", { name: /박서준/ }));
    expect(screen.getByText("받는 분 박서준")).toBeInTheDocument();
    await user.click(next);
    expect(screen.getByText("보낼 계좌: 가람은행 3021178845")).toBeInTheDocument();
  });

  it("transaction history filters money in and keeps the date groups", async () => {
    const user = userEvent.setup();
    render(<TransactionHistoryDemo />);
    expect(screen.getAllByRole("listitem")).toHaveLength(4);
    await user.click(screen.getByRole("button", { name: "입금" }));
    expect(screen.getByRole("button", { name: "입금" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getAllByRole("listitem").map((item) => item.firstChild?.textContent)).toEqual([
      "급여",
      "김하늘",
    ]);
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "출금" }));
    expect(screen.getByText("-6,500원")).toBeInTheDocument();
    expect(screen.queryByText("급여")).not.toBeInTheDocument();
  });
});

describe("media playback", () => {
  it("video controls play, seek, mute and take shortcuts", async () => {
    const user = userEvent.setup();
    render(<VideoControlsDemo />);
    await user.click(screen.getByRole("button", { name: "재생" }));
    expect(screen.getByRole("button", { name: "일시정지" })).toBeInTheDocument();
    const seek = screen.getByRole("slider", { name: "재생 위치" });
    fireEvent.change(seek, { target: { value: "12" } });
    expect(seek).toHaveAttribute("aria-valuetext", "0:12 / 0:24");
    await user.click(screen.getByRole("button", { name: "음소거" }));
    expect(screen.getByRole("button", { name: "음소거 해제" })).toBeInTheDocument();
    fireEvent.keyDown(seek, { key: "k" });
    expect(screen.getByRole("button", { name: "재생" })).toBeInTheDocument();
  });

  it("seek preview names the chapter of the position", () => {
    render(<SeekPreviewDemo />);
    const seek = screen.getByRole("slider", { name: "재생 위치" });
    expect(seek).toHaveAttribute("aria-valuetext", "0:00, 도입");
    fireEvent.change(seek, { target: { value: "175" } });
    expect(seek).toHaveAttribute("aria-valuetext", "2:55, 볶기");
    expect(screen.queryByText("볶기")).not.toBeInTheDocument();
    fireEvent.focus(seek);
    expect(screen.getByText("볶기")).toBeInTheDocument();
  });

  it("mini player docks after scrolling and can be closed", async () => {
    const user = userEvent.setup();
    const { container } = render(<MiniPlayerDemo />);
    const scroller = container.querySelector(".overflow-y-auto")!;
    expect(screen.queryByRole("region", { name: "성수동 골목 산책" })).not.toBeInTheDocument();
    fireEvent.scroll(scroller, { target: { scrollTop: 300 } });
    expect(screen.getByRole("region", { name: "성수동 골목 산책" })).toBeInTheDocument();
    // The visible title is part of the name, so voice control can use it.
    expect(screen.getByRole("button", { name: "크게 보기: 성수동 골목 산책" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "일시정지" }));
    expect(screen.getByText("일시정지됨")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "닫기" }));
    expect(screen.queryByRole("region", { name: "성수동 골목 산책" })).not.toBeInTheDocument();
  });

  it("playback speed picks a menu item and updates the time left", async () => {
    const user = userEvent.setup();
    render(<PlaybackSpeedDemo />);
    expect(screen.getByRole("status")).toHaveTextContent("보통 속도로 8분 남음");
    const trigger = screen.getByRole("button", { name: /속도/ });
    await user.click(trigger);
    expect(screen.getByRole("menuitemradio", { name: "보통" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    expect(screen.getByRole("menuitemradio", { name: "보통" })).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(screen.getByRole("status")).toHaveTextContent("1.5배 속도로 5분 20초 남음");
    expect(trigger).toHaveFocus();
  });

  it("caption settings show the caption in the chosen language and size", async () => {
    const user = userEvent.setup();
    render(<CaptionSettingsDemo />);
    expect(screen.getByRole("combobox", { name: "언어" })).toBeDisabled();
    await user.click(screen.getByRole("switch", { name: "자막" }));
    expect(screen.getByText("오늘은 성수동 골목을 걸어 볼게요")).toHaveClass("text-sm");
    await user.click(screen.getByRole("radio", { name: "크게" }));
    expect(screen.getByText("오늘은 성수동 골목을 걸어 볼게요")).toHaveClass("text-lg");
    await user.selectOptions(screen.getByRole("combobox", { name: "언어" }), "en");
    expect(screen.getByText("Today we're walking the alleys of Seongsu")).toBeInTheDocument();
  });

  it("autoplay next plays after the countdown or on request", async () => {
    vi.useFakeTimers();
    render(<AutoplayNextDemo />);
    expect(screen.getByText("5초 후 재생")).toBeInTheDocument();
    for (let second = 0; second < 5; second++) {
      act(() => vi.advanceTimersByTime(1000));
    }
    expect(screen.getByText("재생 중: 망원 한강공원 산책")).toBeInTheDocument();
    vi.useRealTimers();
  });

  it("autoplay next can be cancelled and turned off", async () => {
    const user = userEvent.setup();
    render(<AutoplayNextDemo />);
    await user.click(screen.getByRole("button", { name: "취소" }));
    expect(screen.queryByRole("heading", { name: "망원 한강공원 산책" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("checkbox", { name: "자동 재생" }));
    await user.click(screen.getByRole("button", { name: "처음 영상 끝으로" }));
    expect(screen.queryByText(/초 후 재생/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "지금 재생" }));
    expect(screen.getByText("재생 중: 망원 한강공원 산책")).toBeInTheDocument();
  });

  it("audio player skips back and forward", async () => {
    const user = userEvent.setup();
    render(<AudioPlayerDemo />);
    const seek = screen.getByRole("slider", { name: "재생 위치" });
    expect(seek).toHaveAttribute("aria-valuetext", "12:40 / 25:20");
    await user.click(screen.getByRole("button", { name: "30초 앞으로" }));
    expect(seek).toHaveAttribute("aria-valuetext", "13:10 / 25:20");
    await user.click(screen.getByRole("button", { name: "15초 뒤로" }));
    expect(seek).toHaveAttribute("aria-valuetext", "12:55 / 25:20");
    await user.click(screen.getByRole("button", { name: "재생" }));
    expect(screen.getByRole("button", { name: "일시정지" })).toBeInTheDocument();
  });
});

describe("messaging", () => {
  it("message grouping moves the time to the newest bubble of a group", async () => {
    const user = userEvent.setup();
    render(<MessageGroupingDemo />);
    expect(screen.getAllByText("김하늘", { selector: "p" })).toHaveLength(1);
    expect(screen.getAllByText("오후 12:03", { selector: "span[aria-hidden]" })).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "보내기" }));
    const mine = screen.getByText("그럼 1시에 봬요").closest("li")!;
    expect(within(mine).getByText("오후 12:03")).toBeInTheDocument();
    expect(screen.getByText("좋아요").closest("li")).not.toHaveTextContent(/오후 12:03$/);
    expect(screen.getAllByText("오후 12:03", { selector: "span[aria-hidden]" })).toHaveLength(1);
  });

  it("unread count goes down as people read and then disappears", async () => {
    const user = userEvent.setup();
    render(<UnreadCountDemo />);
    expect(screen.getAllByText("3명 안 읽음")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "김하늘" }));
    expect(screen.getAllByText("2명 안 읽음")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "박서준" }));
    await user.click(screen.getByRole("button", { name: "이도윤" }));
    expect(screen.queryByText(/안 읽음/)).not.toBeInTheDocument();
  });

  it("typing indicator shows while the reply is being written", () => {
    vi.useFakeTimers();
    render(<TypingIndicatorDemo />);
    fireEvent.click(screen.getByRole("button", { name: "보내기" }));
    expect(screen.getByText("6시 어때요?")).toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.getByRole("status")).toHaveTextContent("김하늘 님이 입력 중");
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.getByText("좋아요, 거기서 봬요")).toBeInTheDocument();
    vi.useRealTimers();
  });

  it("message reply quotes the chosen message and jumps back to it", async () => {
    const user = userEvent.setup();
    render(<MessageReplyDemo />);
    await user.click(screen.getAllByRole("button", { name: "김하늘의 메시지에 답장" })[0]!);
    expect(screen.getByText("김하늘 님에게 답장")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "메시지" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "보내기" }));
    expect(screen.queryByText("김하늘 님에게 답장")).not.toBeInTheDocument();
    const quote = screen.getByRole("button", {
      name: "원래 메시지로 이동: 김하늘, 토요일에 망원 한강공원 갈래요?",
    });
    await user.click(quote);
    expect(screen.getAllByText("토요일에 망원 한강공원 갈래요?")[0]!.closest("div")).toHaveClass(
      "ring-2",
    );
  });

  it("message retry fails offline and delivers after reconnecting", () => {
    vi.useFakeTimers();
    render(<MessageRetryDemo />);
    fireEvent.click(screen.getByRole("button", { name: "보내기" }));
    expect(screen.getByRole("img", { name: "보내는 중" })).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(600));
    expect(screen.getByRole("img", { name: "전송 실패" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "인터넷 연결" }));
    fireEvent.click(screen.getByRole("button", { name: "재전송" }));
    act(() => vi.advanceTimersByTime(600));
    expect(screen.queryByRole("img", { name: "전송 실패" })).not.toBeInTheDocument();
    expect(screen.getByText("오후 3:20")).toBeInTheDocument();
    vi.useRealTimers();
  });

  it("pinned message shows the notice and unpins it", async () => {
    const user = userEvent.setup();
    render(<PinnedMessageDemo />);
    const pin = screen.getByRole("button", { name: "이도윤의 메시지 고정" });
    await user.click(pin);
    expect(pin).toHaveAttribute("aria-pressed", "true");
    await user.click(
      screen.getByRole("button", {
        name: "고정된 메시지로 이동: 공지, 이도윤, 토요일 10시 망원 한강공원 집합이에요",
      }),
    );
    expect(screen.getAllByText("토요일 10시 망원 한강공원 집합이에요").at(-1)).toHaveClass(
      "ring-2",
    );
    await user.click(screen.getByRole("button", { name: "고정 해제" }));
    expect(screen.queryByRole("button", { name: /고정된 메시지로 이동/ })).not.toBeInTheDocument();
  });
});

describe("events and rewards", () => {
  it("attendance check stamps today once", async () => {
    const user = userEvent.setup();
    render(<AttendanceCheckDemo />);
    expect(screen.getByText("2일째 출석")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "출석하기" }));
    expect(screen.getByText("3일째 출석")).toBeInTheDocument();
    expect(screen.getAllByText("출석함")).toHaveLength(3);
    expect(screen.getByRole("button", { name: "내일 또 만나요" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("20P를 받았어요");
  });

  it("prize wheel announces the result only after it stops", () => {
    vi.useFakeTimers();
    render(<PrizeWheelDemo />);
    expect(screen.getByText("오늘 남은 기회 2번")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "돌리기" }));
    expect(screen.getByRole("button", { name: "돌리기" })).toBeDisabled();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("status")).toHaveTextContent("100P 당첨!");
    fireEvent.click(screen.getByRole("button", { name: "돌리기" }));
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("status")).toHaveTextContent("500P 당첨!");
    expect(screen.getByText("오늘 남은 기회 0번")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "돌리기" })).toBeDisabled();
    vi.useRealTimers();
  });

  it("scratch card opens past half or all at once", async () => {
    const user = userEvent.setup();
    render(<ScratchCardDemo />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await user.click(screen.getByRole("button", { name: "한 번에 열기" }));
    expect(screen.getByRole("status")).toHaveTextContent("500P 당첨! 포인트함에 넣었어요");
    expect(screen.getByRole("button", { name: "한 번에 열기" })).toBeDisabled();
  });

  it("leaderboard keeps your row under the top three", async () => {
    const user = userEvent.setup();
    render(<LeaderboardDemo />);
    const rows = () => screen.getAllByRole("listitem").map((row) => row.textContent);
    expect(rows()).toEqual([
      "1위박서준68,200걸음",
      "2위김하늘61,950걸음",
      "3위이도윤58,400걸음",
      "12위정민호(나)42,100걸음",
    ]);
    expect(screen.getAllByRole("listitem")[3]).toHaveAttribute("value", "12");
    await user.click(screen.getByRole("button", { name: "이번 달" }));
    expect(screen.getByRole("list", { name: "이번 달 걸음 수 순위" })).toBeInTheDocument();
    expect(rows()[3]).toBe("7위정민호(나)198,600걸음");
  });

  it("level progress carries leftover XP into the next level", async () => {
    const user = userEvent.setup();
    render(<LevelProgressDemo />);
    const bar = screen.getByRole("progressbar", { name: "다음 레벨까지 진행" });
    expect(bar).toHaveAttribute("aria-valuetext", "320 / 500 XP, 다음 Lv.4 나무 · 180 XP 남음");
    await user.click(screen.getByRole("button", { name: "사진 올리기 +100 XP" }));
    await user.click(screen.getByRole("button", { name: "사진 올리기 +100 XP" }));
    expect(screen.getByText("Lv.4 나무")).toBeInTheDocument();
    expect(bar).toHaveAttribute("aria-valuenow", "20");
    expect(screen.getByRole("status")).toHaveTextContent("레벨이 올랐어요: Lv.4 나무");
  });

  it("referral reward copies the invite code", async () => {
    const user = userEvent.setup();
    render(<ReferralRewardDemo />);
    expect(screen.getByText("초대한 친구 2/3명")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "복사" }));
    expect(screen.getByRole("button", { name: "복사했어요" })).toBeInTheDocument();
    await expect(navigator.clipboard.readText()).resolves.toBe("SEOUL24");
  });
});

describe("booking and returning", () => {
  it("guest selector keeps one adult and stops at the room's limit", async () => {
    const user = userEvent.setup();
    render(<GuestSelectorDemo />);
    await user.click(screen.getByRole("button", { name: /인원/ }));
    await user.click(screen.getByRole("button", { name: "성인 줄이기" }));
    expect(screen.getByRole("button", { name: "성인 줄이기" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "어린이 늘리기" }));
    await user.click(screen.getByRole("button", { name: "어린이 늘리기" }));
    await user.click(screen.getByRole("button", { name: "유아 늘리기" }));
    expect(screen.getByRole("button", { name: "유아 늘리기" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("이 숙소는 최대 4명까지 묵을 수 있어요");
    expect(screen.getByRole("button", { name: /인원/ })).toHaveTextContent(
      "성인 1, 어린이 2, 유아 1",
    );
  });

  it("booking confirmation says so when the clipboard is blocked", async () => {
    const user = userEvent.setup();
    const writeText = vi
      .spyOn(navigator.clipboard, "writeText")
      .mockRejectedValue(new Error("denied"));
    render(<BookingConfirmationDemo />);
    await user.click(screen.getByRole("button", { name: "복사" }));
    expect(screen.getByRole("button", { name: "복사하지 못했어요" })).toBeInTheDocument();
    writeText.mockRestore();
  });

  it("stay search bar moves to the next empty segment and searches once filled", async () => {
    const user = userEvent.setup();
    render(<StaySearchBarDemo />);
    await user.click(screen.getByRole("button", { name: "검색" }));
    expect(screen.getByRole("button", { name: /여행지/ })).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "성수" }));
    expect(screen.getByRole("button", { name: /날짜/ })).toHaveAttribute("aria-expanded", "true");
    await user.click(screen.getByRole("button", { name: "12월 20일–22일" }));
    await user.click(screen.getByRole("button", { name: "2명" }));
    expect(screen.getByRole("button", { name: /인원/ })).toHaveAttribute("aria-expanded", "false");
    await user.click(screen.getByRole("button", { name: "검색" }));
    expect(screen.getByRole("status")).toHaveTextContent("숙소 12곳을 찾았어요");
  });

  it("booking confirmation copies the number and offers a calendar file", async () => {
    const user = userEvent.setup();
    render(<BookingConfirmationDemo />);
    expect(screen.getByRole("region", { name: "예약이 확정됐어요" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "복사" }));
    expect(screen.getByRole("button", { name: "복사했어요" })).toBeInTheDocument();
    await expect(navigator.clipboard.readText()).resolves.toBe("HS-4827");
    await user.click(screen.getByRole("button", { name: "캘린더에 추가" }));
    expect(screen.getByRole("status")).toHaveTextContent("캘린더 파일을 내려받았어요");
  });

  it("pause subscription shows the restart date and restarts", async () => {
    const user = userEvent.setup();
    render(<PauseSubscriptionDemo />);
    await user.click(screen.getByRole("radio", { name: /2개월/ }));
    await user.click(screen.getByRole("button", { name: "2개월 멈추기" }));
    expect(screen.getByText("구독을 멈췄어요")).toBeInTheDocument();
    expect(screen.getByText("2월 10일에 다시 시작")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "지금 다시 시작" }));
    expect(screen.getByRole("status")).toHaveTextContent("구독을 다시 시작했어요");
  });

  it("welcome back resumes the lesson or closes the card", async () => {
    const user = userEvent.setup();
    const { unmount } = render(<WelcomeBackDemo />);
    expect(screen.getByRole("region", { name: "다시 오셨네요, 김하늘 님" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "이어 보기" }));
    expect(screen.getByText("4:12부터 재생 중")).toBeInTheDocument();
    unmount();
    render(<WelcomeBackDemo />);
    await user.click(screen.getByRole("button", { name: "닫기" }));
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });
});
