import type { Meta, StoryObj } from "@storybook/react-vite";

import { ScrollScrub } from "@/shared/ui/patterns/scroll-video-scrubbing/ScrollScrub";

const meta = {
  title: "Patterns/Motion/Scroll-driven Video Scrubbing",
  component: ScrollScrub,
  args: {
    label: "무드 스탠드 조립 영상",
    frameCount: 48,
    duration: 4,
    children: ({ progress, frame, time }) => (
      <div className="grid h-full place-content-center gap-2 bg-slate-50 text-center text-sm">
        <span
          className="mx-auto size-16 rounded-xl bg-amber-300"
          style={{ transform: `rotate(${progress * 180}deg)` }}
        />
        <span className="tabular-nums">
          {time.toFixed(1)}s · {frame + 1}/48
        </span>
      </div>
    ),
  },
  decorators: [(Story) => <div className="w-80 border border-slate-200">{Story()}</div>],
} satisfies Meta<typeof ScrollScrub>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Scrubbing: Story = {};

/** A shorter scroll distance plays the same scene faster. */
export const ShortScroll: Story = { args: { distance: 200 } };
