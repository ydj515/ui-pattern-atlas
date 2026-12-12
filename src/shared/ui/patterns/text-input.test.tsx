import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { CharacterCounterDemo } from "@/entities/pattern/catalog/character-counter/CharacterCounterDemo";
import { ClearableFieldDemo } from "@/entities/pattern/catalog/clear-button/ClearableFieldDemo";
import { LabeledFieldDemo } from "@/entities/pattern/catalog/label/LabeledFieldDemo";
import { MaxLengthFieldDemo } from "@/entities/pattern/catalog/max-length/MaxLengthFieldDemo";
import { NumericKeypadDemo } from "@/entities/pattern/catalog/numeric-keypad/NumericKeypadDemo";
import { PlaceholderFieldDemo } from "@/entities/pattern/catalog/placeholder/PlaceholderFieldDemo";
import { FloatingLabelDemo } from "@/entities/pattern/catalog/floating-label/FloatingLabelDemo";
import { HelperTextFieldDemo } from "@/entities/pattern/catalog/helper-text/HelperTextFieldDemo";
import { InputMaskDemo } from "@/entities/pattern/catalog/input-mask/InputMaskDemo";
import { MarkedFieldDemo } from "@/entities/pattern/catalog/required-mark/MarkedFieldDemo";
import { MultiStepFormDemo } from "@/entities/pattern/catalog/multi-step-form/MultiStepFormDemo";
import { NumberStepperDemo } from "@/entities/pattern/catalog/number-stepper/NumberStepperDemo";
import { OtpInputDemo } from "@/entities/pattern/catalog/otp-input/OtpInputDemo";
import { PasswordFieldDemo } from "@/entities/pattern/catalog/password-field/PasswordFieldDemo";
import { SearchFieldDemo } from "@/entities/pattern/catalog/search-field/SearchFieldDemo";
import { TagInputDemo } from "@/entities/pattern/catalog/tag-input/TagInputDemo";
import { TextareaDemo } from "@/entities/pattern/catalog/textarea/TextareaDemo";
import { TextFieldDemo } from "@/entities/pattern/catalog/text-field/TextFieldDemo";
import { formatWithMask } from "@/shared/ui/patterns/input-mask/MaskedInput";

describe("TextField", () => {
  it("links hint and error, and clears the error once fixed", async () => {
    const user = userEvent.setup();
    render(<TextFieldDemo />);
    const input = screen.getByRole("textbox", { name: /닉네임/ });
    expect(input).toHaveAccessibleDescription("2~12자로 입력해 주세요");
    expect(input).toBeRequired();

    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("닉네임을 입력해 주세요");

    await user.type(input, "하늘");
    expect(input).not.toHaveAttribute("aria-invalid");
    await user.click(screen.getByRole("button", { name: "저장" }));
    expect(screen.getByRole("status")).toHaveTextContent("저장했어요");
  });
});

describe("PasswordField", () => {
  it("ticks the rules off and toggles visibility", async () => {
    const user = userEvent.setup();
    const { container } = render(<PasswordFieldDemo />);
    const input = container.querySelector("input")!;
    expect(input).toHaveAttribute("type", "password");

    await user.type(input, "sky2026!");
    expect(screen.getByText("8자 이상").closest("li")).toHaveTextContent("(충족)");
    expect(screen.getByText("특수문자 포함").closest("li")).toHaveTextContent("(충족)");

    const toggle = screen.getByRole("button", { name: "비밀번호 보기" });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(input).toHaveAttribute("type", "text");
  });
});

describe("SearchField", () => {
  it("focuses on /, filters, clears with Escape and the button", async () => {
    const user = userEvent.setup();
    render(<SearchFieldDemo />);
    const input = screen.getByRole("searchbox", { name: "문서 검색" });

    await user.keyboard("/");
    expect(input).toHaveFocus();
    await user.keyboard("버튼");
    expect(within(screen.getByRole("list")).getAllByRole("listitem")).toHaveLength(2);

    await user.keyboard("{Escape}");
    expect(input).toHaveValue("");

    await user.type(input, "색상");
    await user.click(screen.getByRole("button", { name: "검색어 지우기" }));
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
  });
});

describe("OtpInput", () => {
  it("moves through the boxes, accepts a paste and verifies", async () => {
    const user = userEvent.setup();
    render(<OtpInputDemo />);
    const first = screen.getByRole("textbox", { name: "인증번호 1/6자리" });
    expect(first).toHaveAttribute("autocomplete", "one-time-code");

    await user.click(first);
    await user.keyboard("12");
    expect(screen.getByRole("textbox", { name: "인증번호 3/6자리" })).toHaveFocus();
    await user.keyboard("{Backspace}");
    expect(screen.getByRole("textbox", { name: "인증번호 2/6자리" })).toHaveValue("");
    // Delete on a selected digit empties its box too.
    await user.click(first);
    await user.keyboard("{Delete}");
    expect(first).toHaveValue("");
    expect(first).toHaveFocus();
    await user.keyboard("1");

    fireEvent.paste(first, { clipboardData: { getData: () => "123-456" } });
    expect(screen.getByRole("status")).toHaveTextContent("인증됐어요");
  });

  it("flags a wrong code", async () => {
    const user = userEvent.setup();
    render(<OtpInputDemo />);
    await user.click(screen.getByRole("textbox", { name: "인증번호 1/6자리" }));
    await user.keyboard("654321");
    expect(screen.getByRole("status")).toHaveTextContent("코드가 맞지 않아요");
    expect(screen.getByRole("textbox", { name: "인증번호 1/6자리" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });
});

describe("Textarea", () => {
  it("counts characters and links the counter", async () => {
    const user = userEvent.setup();
    render(<TextareaDemo />);
    const textarea = screen.getByRole("textbox", { name: "후기" });
    expect(textarea).toHaveAccessibleDescription("30/100");
    await user.type(textarea, "!");
    expect(textarea).toHaveAccessibleDescription("31/100");
    expect(textarea).toHaveAttribute("maxLength", "100");
  });
});

describe("NumberStepper", () => {
  it("steps with buttons and arrows, clamps typed values and stops at the limits", async () => {
    const user = userEvent.setup();
    render(<NumberStepperDemo />);
    const spin = screen.getByRole("spinbutton", { name: "수량" });
    expect(screen.getByRole("button", { name: "수량 줄이기" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "수량 늘리기" }));
    expect(spin).toHaveAttribute("aria-valuenow", "2");
    expect(screen.getByText("합계 24,000원")).toBeInTheDocument();

    await user.click(spin);
    await user.keyboard("{ArrowUp}");
    expect(spin).toHaveAttribute("aria-valuenow", "3");

    await user.clear(spin);
    await user.type(spin, "9");
    await user.tab();
    expect(spin).toHaveAttribute("aria-valuenow", "5");
    expect(screen.getByRole("button", { name: "수량 늘리기" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("최대 5개까지 살 수 있어요");
  });
});

describe("InputMask", () => {
  it("formats digits and stores only digits", async () => {
    expect(formatWithMask("01012345678", "000-0000-0000")).toBe("010-1234-5678");
    expect(formatWithMask("0101", "000-0000-0000")).toBe("010-1");

    const user = userEvent.setup();
    render(<InputMaskDemo />);
    const phone = screen.getByRole("textbox", { name: "휴대폰 번호" });
    await user.type(phone, "01012345678");
    expect(phone).toHaveValue("010-1234-5678");
    expect(screen.getByText("저장되는 값: 01012345678")).toBeInTheDocument();
  });
});

describe("TagInput", () => {
  it("adds on Enter, ignores IME composition and removes chips", async () => {
    const user = userEvent.setup();
    render(<TagInputDemo />);
    const input = screen.getByRole("textbox", { name: "관심 분야" });

    await user.type(input, "개발{Enter}");
    expect(screen.getByRole("button", { name: "개발 삭제" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("개발 태그를 추가했어요");

    await user.type(input, "마케");
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    expect(input).toHaveValue("마케");

    await user.click(screen.getByRole("button", { name: "디자인 삭제" }));
    expect(screen.queryByRole("button", { name: "디자인 삭제" })).not.toBeInTheDocument();
    expect(input).toHaveFocus();
  });
});

describe("MultiStepForm", () => {
  it("moves between steps, keeps values and focuses each heading", async () => {
    const user = userEvent.setup();
    render(<MultiStepFormDemo />);
    expect(screen.getByText("1/3단계")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "다음" }));
    expect(screen.getByRole("heading", { name: "결제 수단" })).toHaveFocus();
    await user.click(screen.getByRole("radio", { name: "계좌이체" }));
    await user.click(screen.getByRole("button", { name: "이전" }));
    expect(screen.getByRole("textbox", { name: "이름" })).toHaveValue("김하늘");

    await user.click(screen.getByRole("button", { name: "다음" }));
    await user.click(screen.getByRole("button", { name: "다음" }));
    expect(screen.getByText("계좌이체")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "주문하기" }));
    expect(screen.getByRole("status")).toHaveTextContent("주문을 마쳤어요");
  });
});

describe("FloatingLabel", () => {
  it("keeps a real label for each field", () => {
    render(<FloatingLabelDemo />);
    act(() => {
      screen.getByRole("textbox", { name: "이메일" }).focus();
    });
    expect(screen.getByRole("textbox", { name: "이메일" })).toHaveAttribute("placeholder", " ");
    expect(screen.getByRole("textbox", { name: "이름" })).toBeInTheDocument();
  });
});

describe("HelperTextField", () => {
  it("keeps describing the field after the person types", async () => {
    const user = userEvent.setup();
    render(<HelperTextFieldDemo />);
    const field = screen.getByLabelText("새 비밀번호");
    await user.type(field, "seoul2026");
    expect(field).toHaveAccessibleDescription("8자 이상, 숫자를 하나 이상 넣어 주세요");
  });
});

describe("MarkedField", () => {
  it("stops at an empty required field and lets the optional one stay empty", async () => {
    const user = userEvent.setup();
    render(<MarkedFieldDemo />);
    const name = screen.getByRole("textbox", { name: "받는 분 (필수)" });
    expect(name).toBeRequired();
    expect(screen.getByRole("textbox", { name: "배송 메모 (선택)" })).not.toBeRequired();
    await user.click(screen.getByRole("button", { name: "다음" }));
    expect(name).toHaveFocus();
    expect(name).toBeInvalid();
    expect(name).toHaveAccessibleDescription("받는 분을 입력해 주세요");
    await user.type(name, "김하늘");
    await user.click(screen.getByRole("button", { name: "다음" }));
    expect(screen.getByRole("status")).toHaveTextContent("다음 단계로 넘어갔어요");
  });
});

describe("PlaceholderField", () => {
  it("keeps its name once the example is gone", async () => {
    const user = userEvent.setup();
    render(<PlaceholderFieldDemo />);
    const field = screen.getByPlaceholderText("예: 010-1234-5678");
    await user.type(field, "010-1234-5678");
    expect(field).toHaveValue("010-1234-5678");
    expect(field).toHaveAccessibleName("휴대폰 번호");
  });
});

describe("LabeledField", () => {
  it("focuses the field and toggles the checkbox from their labels", async () => {
    const user = userEvent.setup();
    render(<LabeledFieldDemo />);
    await user.click(screen.getByText("휴대폰 번호"));
    expect(screen.getByRole("textbox", { name: "휴대폰 번호" })).toHaveFocus();
    await user.click(screen.getByText("문자로 배송 알림 받기"));
    expect(screen.getByRole("checkbox", { name: "문자로 배송 알림 받기" })).toBeChecked();
  });
});

describe("CharacterCounter", () => {
  it("allows text past the limit and says how much to cut", async () => {
    const user = userEvent.setup();
    render(<CharacterCounterDemo />);
    const field = screen.getByRole("textbox", { name: "한 줄 후기" });
    await user.type(field, "배송이 빠르고");
    expect(field).toHaveAccessibleDescription("7/12");
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    await user.type(field, " 포장도 좋아요");
    expect(field).toHaveValue("배송이 빠르고 포장도 좋아요");
    expect(field).toBeInvalid();
    expect(screen.getByRole("status")).toHaveTextContent("3자 줄여 주세요");
  });

  it("does not count an emoji as two characters", async () => {
    const user = userEvent.setup();
    render(<CharacterCounterDemo />);
    const field = screen.getByRole("textbox", { name: "한 줄 후기" });
    await user.type(field, "😀");
    expect(field).toHaveAccessibleDescription("1/12");
  });
});

describe("MaxLengthField", () => {
  it("states the limit, stops there and says it is reached", async () => {
    const user = userEvent.setup();
    render(<MaxLengthFieldDemo />);
    const field = screen.getByRole("textbox", { name: "닉네임" });
    expect(field).toHaveAccessibleDescription("8자까지 쓸 수 있어요");
    await user.type(field, "동네가게단골손님들");
    expect(field).toHaveValue("동네가게단골손님");
    expect(screen.getByRole("status")).toHaveTextContent("8자를 모두 썼어요");
  });
});

describe("ClearableField", () => {
  it("empties the field, keeps focus there and hides the button", async () => {
    const user = userEvent.setup();
    render(<ClearableFieldDemo />);
    const field = screen.getByRole("textbox", { name: "상품 이름" });
    expect(field).toHaveValue("린넨 셔츠");
    await user.click(screen.getByRole("button", { name: "상품 이름 지우기" }));
    expect(field).toHaveValue("");
    expect(field).toHaveFocus();
    expect(screen.queryByRole("button", { name: "상품 이름 지우기" })).not.toBeInTheDocument();
  });
});

describe("NumericKeypad", () => {
  it("types from its buttons and from the keyboard, and deletes one digit", async () => {
    const user = userEvent.setup();
    render(<NumericKeypadDemo />);
    const amount = screen.getByRole("status");
    await user.click(screen.getByRole("button", { name: "0" }));
    expect(amount).toHaveTextContent("0원");
    await user.click(screen.getByRole("button", { name: "3" }));
    await user.keyboard("000");
    expect(amount).toHaveTextContent("3,000원");
    await user.keyboard("{Backspace}");
    expect(amount).toHaveTextContent("300원");
    await user.click(screen.getByRole("button", { name: "한 자리 지우기" }));
    expect(amount).toHaveTextContent("30원");
    await user.keyboard("99999999");
    expect(amount).toHaveTextContent("3,099,999원");
  });
});
