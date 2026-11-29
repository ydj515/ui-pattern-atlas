import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { useThumbnailMotion } from "@/features/toggle-motion/model/useThumbnailMotion";
import { ThumbnailMotionToggle } from "@/features/toggle-motion/ui/ThumbnailMotionToggle";

function Harness() {
  const motion = useThumbnailMotion();
  return <ThumbnailMotionToggle paused={motion.paused} onToggle={motion.toggle} />;
}

describe("ThumbnailMotionToggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.thumbMotion;
  });

  it("pauses and resumes thumbnail loops and persists the preference", async () => {
    const user = userEvent.setup();
    render(<Harness />);
    const button = screen.getByRole("button", { name: "카드 애니메이션 일시정지" });
    expect(button).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement.dataset.thumbMotion).toBe("playing");

    await user.click(button);
    expect(screen.getByRole("button", { name: "카드 애니메이션 재생" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(document.documentElement.dataset.thumbMotion).toBe("paused");
    expect(window.localStorage.getItem("ui-pattern-atlas.thumb-motion")).toBe("paused");
  });
});
