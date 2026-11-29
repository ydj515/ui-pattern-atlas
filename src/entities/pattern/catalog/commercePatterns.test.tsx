import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { PickupStoreFinderDemo } from "@/entities/pattern/catalog/pickup-store-finder/PickupStoreFinderDemo";
import { ProductVariantSelectorDemo } from "@/entities/pattern/catalog/product-variant-selector/ProductVariantSelectorDemo";
import { SearchThisAreaDemo } from "@/entities/pattern/catalog/search-this-area/SearchThisAreaDemo";
import { ServiceBookingDemo } from "@/entities/pattern/catalog/service-booking/ServiceBookingDemo";
import { SplitBillDemo } from "@/entities/pattern/catalog/split-bill/SplitBillDemo";
import { splitEvenly } from "@/shared/ui/patterns/split-bill/SplitBill";

describe("ProductVariantSelector", () => {
  it("releases the size when the new colour has it sold out", async () => {
    const user = userEvent.setup();
    render(<ProductVariantSelectorDemo />);
    expect(screen.getByRole("button", { name: "사이즈를 고르세요" })).toBeDisabled();
    await user.click(screen.getByRole("radio", { name: "260" }));
    expect(screen.getByRole("button", { name: "구매하기" })).toBeEnabled();

    await user.click(screen.getByRole("radio", { name: "검정" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "검정 260은 품절이라 사이즈 선택을 풀었어요",
    );
    expect(screen.getByRole("radio", { name: /260/ })).toBeDisabled();
    expect(screen.getByRole("radio", { name: /260/ })).not.toBeChecked();
    expect(screen.getByRole("button", { name: "사이즈를 고르세요" })).toBeDisabled();
  });
});

describe("SplitBill", () => {
  it("splits to the won and adds up", () => {
    expect(splitEvenly(50000, 3)).toEqual([16667, 16667, 16666]);
    expect(splitEvenly(30000, 2)).toEqual([15000, 15000]);
  });

  it("shows the excess after an edit and re-splits the rest", async () => {
    const user = userEvent.setup();
    render(<SplitBillDemo />);
    const minji = screen.getByLabelText("민지");
    await user.clear(minji);
    await user.type(minji, "20000");
    expect(minji).toHaveValue("20,000");
    expect(screen.getByRole("status")).toHaveTextContent("3,333원 초과");
    expect(screen.getByRole("button", { name: "정산 요청 보내기" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "나머지 다시 나누기" }));
    expect(screen.getByLabelText("나")).toHaveValue("15,000");
    expect(screen.getByLabelText("도윤")).toHaveValue("15,000");
    expect(screen.getByRole("status")).toHaveTextContent("합계가 맞아요");
    await user.click(screen.getByRole("button", { name: "정산 요청 보내기" }));
    expect(screen.getByText("민지, 도윤에게 정산 요청을 보냈어요")).toBeInTheDocument();
  });
});

describe("ServiceBooking", () => {
  it("keeps the staff member, releases the time and suggests the next one", async () => {
    const user = userEvent.setup();
    render(<ServiceBookingDemo />);
    expect(screen.getByRole("button", { name: "예약하기 · 커트 · 지수 · 14:00" })).toBeEnabled();

    await user.click(screen.getByRole("radio", { name: "염색 90분" }));
    expect(screen.getByRole("radio", { name: "지수" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "민호" })).toBeDisabled();
    expect(screen.getByRole("radio", { name: "14:00" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("다음 가능 시간은 16:00예요");
    expect(screen.getByRole("button", { name: "시간을 고르세요" })).toBeDisabled();

    await user.click(screen.getByRole("radio", { name: /16:00/ }));
    expect(screen.getByRole("button", { name: "예약하기 · 염색 · 지수 · 16:00" })).toBeEnabled();
  });
});

describe("PickupStoreFinder", () => {
  it("flags the chosen store as short without switching it", async () => {
    const user = userEvent.setup();
    render(<PickupStoreFinderDemo />);
    expect(screen.getByRole("status")).toHaveTextContent("성수점에서 픽업해요");
    await user.click(screen.getByRole("button", { name: "머그컵 수량 늘리기" }));
    expect(screen.getByRole("status")).toHaveTextContent(
      "성수점: 머그컵 1개 부족 · 다른 매장을 고르세요",
    );
    expect(screen.getByRole("radio", { name: /성수점/ })).toBeChecked();

    await user.click(screen.getByRole("radio", { name: /건대점/ }));
    expect(screen.getByRole("status")).toHaveTextContent("건대점에서 픽업해요");
  });
});

describe("SearchThisArea", () => {
  it("keeps results while the map moves and replaces them on request", async () => {
    const user = userEvent.setup();
    render(<SearchThisAreaDemo />);
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("이 지역 숙소 4개");
    expect(screen.queryByRole("button", { name: /이 지역 검색/ })).not.toBeInTheDocument();

    screen.getByRole("region", { name: /숙소 지도/ }).focus();
    await user.keyboard("{ArrowRight}".repeat(7));
    expect(status).toHaveTextContent("이 지역 숙소 4개");
    await user.click(screen.getByRole("button", { name: /이 지역 검색/ }));
    expect(status).toHaveTextContent("이 지역 숙소 5개");
    expect(screen.getByText("서울숲 하우스")).toBeInTheDocument();
    expect(screen.queryByText("성수 스테이")).not.toBeInTheDocument();
  });
});
