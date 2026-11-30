import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { EditConflictDemo } from "@/entities/pattern/catalog/edit-conflict/EditConflictDemo";
import { RescheduleDemo } from "@/entities/pattern/catalog/reschedule/RescheduleDemo";
import { ReturnExchangeDemo } from "@/entities/pattern/catalog/return-exchange/ReturnExchangeDemo";
import { SubscribeAndSaveDemo } from "@/entities/pattern/catalog/subscribe-and-save/SubscribeAndSaveDemo";
import { WaitlistDemo } from "@/entities/pattern/catalog/waitlist/WaitlistDemo";
import { splitChanges } from "@/shared/ui/patterns/edit-conflict/EditConflict";

describe("EditConflict", () => {
  it("merges the other person's change and asks only about the clashing field", async () => {
    const user = userEvent.setup();
    render(<EditConflictDemo />);
    expect(screen.getByRole("textbox", { name: "제목" })).toHaveValue("연말 니트 기획전");
    await user.click(screen.getByRole("button", { name: "저장" }));

    expect(screen.getByText("지수님이 먼저 저장했어요. 겹친 칸을 골라 주세요")).toBeInTheDocument();
    expect(screen.getByText("할인율은 지수님 수정을 반영해요")).toBeInTheDocument();
    expect(screen.getAllByRole("radio")).toHaveLength(2);
    const save = screen.getByRole("button", { name: "고른 내용으로 저장" });
    expect(save).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: /내 수정/ }));
    await user.click(save);
    expect(screen.getByRole("status")).toHaveTextContent("버전 4로 저장했어요");
    expect(screen.getByRole("textbox", { name: "제목" })).toHaveValue("연말 니트 기획전");
    expect(screen.getByRole("textbox", { name: "할인율" })).toHaveValue("20%");
  });

  it("finds no conflict when the two sides changed different fields", () => {
    const fields = [
      { id: "title", label: "제목" },
      { id: "discount", label: "할인율" },
    ];
    const base = { title: "A", discount: "10%" };
    const { conflicts, merged } = splitChanges(
      fields,
      base,
      { title: "B", discount: "10%" },
      { title: "A", discount: "20%" },
    );
    expect(conflicts).toEqual([]);
    expect(merged.map((field) => field.id)).toEqual(["discount"]);
  });
});

describe("SubscribeAndSave", () => {
  it("starts on one-time purchase and updates dates and cost with the interval", async () => {
    const user = userEvent.setup();
    render(<SubscribeAndSaveDemo />);
    expect(screen.getByRole("button", { name: "구매하기 · 18,000원" })).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: /정기 배송/ }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "다음 배송 12월 3일 (목), 12월 17일 (목), 12월 31일 (목)",
    );
    expect(screen.getByText("4주에 32,400원")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: "4주" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "다음 배송 12월 3일 (목), 12월 31일 (목), 1월 28일 (목)",
    );
    expect(screen.getByText("4주에 16,200원")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "정기 배송 시작 · 16,200원" })).toBeInTheDocument();
  });
});

describe("ReturnExchange", () => {
  it("shows who pays shipping by reason and waits for the new size", async () => {
    const user = userEvent.setup();
    render(<ReturnExchangeDemo />);
    const status = screen.getByRole("status");
    expect(screen.getByRole("button", { name: "상품을 고르세요" })).toBeDisabled();

    await user.click(screen.getByRole("checkbox", { name: /러닝화/ }));
    expect(status).toHaveTextContent("사유를 고르면 배송비를 알려 드려요");
    await user.selectOptions(screen.getByRole("combobox", { name: "사유 선택" }), "size");
    expect(status).toHaveTextContent("왕복 배송비 6,000원 · 고객 부담");
    expect(screen.getByRole("button", { name: "교환 신청 · 1개" })).toBeDisabled();

    await user.selectOptions(screen.getByRole("combobox", { name: "러닝화 교환할 사이즈" }), "280");
    expect(screen.getByRole("button", { name: "교환 신청 · 1개" })).toBeEnabled();
    await user.selectOptions(screen.getByRole("combobox", { name: "사유 선택" }), "defect");
    expect(status).toHaveTextContent("배송비 무료 · 판매자 부담");

    await user.click(screen.getByRole("radio", { name: "반품" }));
    await user.selectOptions(screen.getByRole("combobox", { name: "사유 선택" }), "size");
    expect(status).toHaveTextContent("반품 배송비 3,000원 고객 부담 · 환불 126,000원");
  });
});

describe("Reschedule", () => {
  it("keeps the current booking until the new time is confirmed", async () => {
    const user = userEvent.setup();
    render(<RescheduleDemo />);
    expect(screen.getByRole("radio", { name: /^15:00/ })).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: "12 토" }));
    await user.click(screen.getByRole("radio", { name: "11:00" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "12월 11일 (금) 15:00 → 12월 12일 (토) 11:00 · 주말 요금 +3,000원",
    );
    expect(screen.getByText("12월 11일 (금) 15:00", { selector: "span" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "12월 12일 (토) 11:00으로 변경" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "예약을 12월 12일 (토) 11:00으로 옮겼어요",
    );
    expect(screen.getByRole("radio", { name: /^11:00/ })).toBeDisabled();
  });
});

describe("Waitlist", () => {
  it("offers open seats first, shows the place in line and leaves in one press", async () => {
    const user = userEvent.setup();
    render(<WaitlistDemo />);
    expect(screen.getByText("12월 20일 (일) 19:00은 3석 남았어요")).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: /12월 20일 \(일\) 19:00/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "좌석 늘리기" }));
    expect(screen.getByRole("button", { name: "좌석 늘리기" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "빈자리 알림 신청" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "12월 19일 (토) 19:00 · 2석 · 대기 13번째",
    );

    await user.click(screen.getByRole("button", { name: "대기 취소" }));
    expect(screen.getByRole("status")).toHaveTextContent("대기를 취소했어요");
    await user.click(screen.getByRole("radio", { name: /12월 20일 \(일\) 15:00/ }));
    await user.click(screen.getByRole("button", { name: "빈자리 알림 신청" }));
    expect(screen.getByRole("status")).toHaveTextContent("대기 5번째");
  });
});
