import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import type { GuideLoader, PatternGuide } from "@/entities/pattern/model/pattern";
import { usePatternGuide } from "@/entities/pattern/model/usePatternGuide";

const GUIDE: PatternGuide = {
  whenToUse: ["When it helps"],
  whenNotToUse: [],
  alternatives: [],
  accessibility: [],
};

function Section({ load, name }: { readonly load: GuideLoader; readonly name: string }) {
  const { status, guide, retry } = usePatternGuide(load);
  return (
    <section aria-label={name}>
      {guide ? guide.whenToUse[0] : status}
      {status === "failed" ? <button onClick={retry}>{`retry ${name}`}</button> : null}
    </section>
  );
}

describe("usePatternGuide", () => {
  it("loads once for every section and recovers all of them from one retry", async () => {
    const load = vi
      .fn<GuideLoader>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValue(GUIDE);
    render(
      <>
        <Section load={load} name="first" />
        <Section load={load} name="second" />
        <Section load={load} name="third" />
      </>,
    );
    expect(await screen.findByRole("button", { name: "retry first" })).toBeInTheDocument();
    expect(screen.getAllByText("failed")).toHaveLength(3);
    expect(load).toHaveBeenCalledTimes(1);

    await userEvent.click(screen.getByRole("button", { name: "retry second" }));
    expect(await screen.findAllByText("When it helps")).toHaveLength(3);
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("shows guidance loaded before right away and tries a failed one again on the next visit", async () => {
    const load = vi.fn<GuideLoader>().mockRejectedValueOnce(new Error("offline"));
    const first = render(<Section load={load} name="page" />);
    expect(await screen.findByText("failed")).toBeInTheDocument();
    first.unmount();

    load.mockResolvedValue(GUIDE);
    const second = render(<Section load={load} name="page" />);
    expect(await screen.findByText("When it helps")).toBeInTheDocument();
    second.unmount();

    // Loaded before: no new request, no loading state.
    await act(async () => {
      render(<Section load={load} name="page" />);
    });
    expect(screen.getByText("When it helps")).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
  });
});
