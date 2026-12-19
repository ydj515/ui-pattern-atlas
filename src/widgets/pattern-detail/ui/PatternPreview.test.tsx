import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentType } from "react";
import { describe, expect, it, vi } from "vitest";

import { LocaleProvider } from "@/shared/i18n/locale";
import { PatternPreview } from "@/widgets/pattern-detail/ui/PatternPreview";

function Demo() {
  return <p>데모 화면</p>;
}

function failingThenLoading(failures: number) {
  const load = vi.fn<() => Promise<ComponentType>>();
  for (let index = 0; index < failures; index += 1) {
    load.mockRejectedValueOnce(new Error("Failed to fetch dynamically imported module"));
  }
  return load.mockResolvedValue(Demo);
}

function stage() {
  const stageBody = screen.getByRole("alert").closest("[aria-busy]");
  if (!stageBody) throw new Error("The preview stage is missing");
  return stageBody;
}

describe("PatternPreview", () => {
  it("says the demo failed, stops looking busy and shows the demo after a retry", async () => {
    const load = failingThenLoading(1);
    render(<PatternPreview loadPreview={load} />);

    expect(await screen.findByRole("alert")).toHaveTextContent("미리보기를 불러오지 못했어요.");
    expect(stage()).toHaveAttribute("aria-busy", "false");
    expect(screen.queryByRole("button", { name: "새로고침" })).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(await screen.findByText("데모 화면")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("suggests reloading the page once a retry has failed too", async () => {
    const load = failingThenLoading(2);
    render(<PatternPreview loadPreview={load} />);

    await userEvent.click(await screen.findByRole("button", { name: "다시 시도" }));
    expect(
      await screen.findByText("다시 시도해도 안 되면 페이지를 새로고침해 주세요."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "새로고침" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "다시 시도" }));
    expect(await screen.findByText("데모 화면")).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(3);
  });

  it("tries a failed demo again when the page's own start-over button is pressed", async () => {
    const load = failingThenLoading(1);
    const { rerender } = render(<PatternPreview loadPreview={load} resetKey={0} />);
    await screen.findByRole("alert");

    rerender(<PatternPreview loadPreview={load} resetKey={1} />);
    expect(await screen.findByText("데모 화면")).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("keeps a loaded demo and only remounts it on start over", async () => {
    const load = failingThenLoading(0);
    const { rerender } = render(<PatternPreview loadPreview={load} resetKey={0} />);
    await screen.findByText("데모 화면");

    rerender(<PatternPreview loadPreview={load} resetKey={1} />);
    expect(screen.getByText("데모 화면")).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("explains the failure in English on English pages", async () => {
    render(
      <LocaleProvider locale="en">
        <PatternPreview loadPreview={failingThenLoading(2)} />
      </LocaleProvider>,
    );

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't load the preview.");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("button", { name: "Reload page" })).toBeInTheDocument();
    expect(screen.getByText("If trying again doesn't help, reload the page.")).toBeInTheDocument();
  });
});
