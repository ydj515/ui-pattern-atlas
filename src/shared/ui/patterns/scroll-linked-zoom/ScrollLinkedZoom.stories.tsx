import type { Meta, StoryObj } from "@storybook/react-vite";

import { ScrollLinkedZoom } from "@/shared/ui/patterns/scroll-linked-zoom/ScrollLinkedZoom";

const article = (
  <div className="bg-white p-4 text-sm text-slate-700">
    <h3 className="text-base font-semibold text-slate-900">빛과 그림자 사진전</h3>
    <p className="mt-2 h-60">성수 아트홀 2층 · 12월 20일 – 2월 28일</p>
  </div>
);

const meta = {
  title: "Patterns/Motion/Scroll-linked Zoom",
  component: ScrollLinkedZoom,
  args: {
    label: "빛과 그림자 사진전",
    from: 2.4,
    to: 1,
    stageHeight: 208,
    after: article,
    children: <div className="h-44 w-32 rounded-lg bg-slate-900" />,
  },
  decorators: [(Story) => <div className="w-80 border border-slate-200">{Story()}</div>],
} satisfies Meta<typeof ScrollLinkedZoom>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A big poster shrinks into its place as the page scrolls. */
export const ZoomOut: Story = {};

/** A photo grows inside its fixed crop as the page scrolls. */
export const ZoomInWithinCrop: Story = {
  args: {
    from: 1,
    to: 1.6,
    crop: true,
    frameClassName: "rounded-xl",
    children: (
      <div className="h-40 w-64 bg-gradient-to-b from-sky-300 to-amber-200">
        <div className="mx-auto mt-16 h-10 w-20 rounded-t-full bg-slate-700" />
      </div>
    ),
  },
};
