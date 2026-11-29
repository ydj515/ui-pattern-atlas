import { RepeatableFieldsDemo } from "@/entities/pattern/catalog/repeatable-fields/RepeatableFieldsDemo";
import { ColumnMappingDemo } from "@/entities/pattern/catalog/column-mapping/ColumnMappingDemo";
import { RuleBuilderDemo } from "@/entities/pattern/catalog/rule-builder/RuleBuilderDemo";
import { OverflowTabsDemo } from "@/entities/pattern/catalog/overflow-tabs/OverflowTabsDemo";
import { ChartBrushingDemo } from "@/entities/pattern/catalog/chart-brushing/ChartBrushingDemo";
import { ImageHotspotsDemo } from "@/entities/pattern/catalog/image-hotspots/ImageHotspotsDemo";
import { ScrollShadowsDemo } from "@/entities/pattern/catalog/scroll-shadows/ScrollShadowsDemo";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
it("preserves the other quote items when removing a row", async () => {
  render(<RepeatableFieldsDemo />);
  await userEvent.click(screen.getByText("품목 추가"));
  const fields = screen.getAllByRole("textbox");
  await userEvent.type(fields[1]!, "연필");
  await userEvent.click(screen.getByRole("button", { name: "삭제 1" }));
  expect(screen.getByRole("textbox")).toHaveValue("연필");
  expect(screen.getByText("품목 추가")).toHaveFocus();
});
it("previews the selected source column and clears an unmapped field", async () => {
  render(<ColumnMappingDemo />);
  const field = screen.getByRole("combobox");
  await userEvent.selectOptions(field, "연락처");
  expect(screen.getByRole("status")).toHaveTextContent("010-0000-0000");
  await userEvent.selectOptions(field, "");
  expect(screen.getByRole("status")).toHaveTextContent("—");
});
it("computes the intersection and union from the selected rules", async () => {
  render(<RuleBuilderDemo />);
  await userEvent.click(screen.getByLabelText("서울 거주"));
  await userEvent.click(screen.getByLabelText("최근 30일 구매"));
  expect(screen.getByRole("status")).toHaveTextContent("1");
  expect(screen.queryByText("박지우")).not.toBeInTheDocument();
  await userEvent.selectOptions(screen.getByRole("combobox"), "any");
  expect(screen.getByText("박지우")).toBeVisible();
  expect(screen.getByRole("status")).toHaveTextContent("3");
});
it("opens a destination from the overflow picker", async () => {
  render(<OverflowTabsDemo />);
  await userEvent.selectOptions(screen.getByRole("combobox", { name: "더 보기" }), "3");
  expect(screen.getByRole("status")).toHaveTextContent("문서 수정");
});
it("filters linked transactions with the keyboard-accessible interval controls", async () => {
  render(<ChartBrushingDemo />);
  await userEvent.selectOptions(screen.getByLabelText("시작일"), "10");
  await userEvent.selectOptions(screen.getByLabelText("종료일"), "16");
  expect(screen.getByText("43건")).toBeVisible();
  expect(screen.getAllByRole("listitem")).toHaveLength(7);
  expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("10일");
});
it("changes and dismisses hotspot descriptions", async () => {
  render(<ImageHotspotsDemo />);
  await userEvent.click(screen.getByRole("button", { name: "렌즈" }));
  expect(screen.getByRole("status")).toHaveTextContent("35mm");
  const dial = screen.getByRole("button", { name: "다이얼" });
  await userEvent.click(dial);
  expect(screen.getByRole("status")).toHaveTextContent("촬영 모드");
  await userEvent.click(dial);
  expect(screen.getByRole("status")).toBeEmptyDOMElement();
});
it("exposes the complete agenda in one keyboard-scrollable region", () => {
  render(<ScrollShadowsDemo />);
  const region = screen.getByRole("region", { name: "회의 안건" });
  region.focus();
  expect(region).toHaveFocus();
  fireEvent.scroll(region);
  expect(within(region).getAllByRole("listitem")).toHaveLength(6);
});
