import type { Meta, StoryObj } from "@storybook/react-vite";

import { ImageHotspots } from "@/shared/ui/patterns/image-hotspots/ImageHotspots";

const meta = {
  title: "Patterns/Cards and Gallery/Image Hotspots",
  component: ImageHotspots,
  args: {
    image: (
      <svg viewBox="0 0 320 240" role="img" aria-label="카메라" className="block w-full">
        <rect x="50" y="80" width="220" height="120" rx="16" className="fill-slate-800" />
        <circle cx="160" cy="140" r="42" className="fill-slate-900" />
      </svg>
    ),
    hotspots: [
      { id: "body", label: "본체", description: "가벼운 마그네슘 합금 본체예요.", x: 25, y: 45 },
      { id: "lens", label: "렌즈", description: "35mm 단렌즈, 조리개 f/2.", x: 70, y: 58 },
    ],
    closeLabel: "설명 닫기",
  },
  argTypes: { image: { control: false } },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof ImageHotspots>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Closed: Story = {};
export const LensOpen: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "렌즈" }));
  },
};
