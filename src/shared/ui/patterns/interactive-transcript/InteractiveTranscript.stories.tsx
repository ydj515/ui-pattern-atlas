import type { Meta, StoryObj } from "@storybook/react-vite";

import { InteractiveTranscript } from "@/shared/ui/patterns/interactive-transcript/InteractiveTranscript";

const meta = {
  title: "Patterns/Navigation/Interactive Transcript",
  component: InteractiveTranscript,
  args: {
    cues: [
      { start: 0, text: "안녕하세요, 오늘은 화면 설계 이야기를 나눠 볼게요." },
      { start: 6, text: "처음 맡았던 프로젝트는 예약 앱이었어요." },
      { start: 12, text: "사람들이 날짜를 고르다 자꾸 멈추더라고요." },
      { start: 18, text: "그래서 가격을 달력에 바로 보여 주기로 했죠." },
    ],
    duration: 24,
    labels: { play: "재생", pause: "일시정지", transcript: "스크립트", follow: "현재 문장으로" },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof InteractiveTranscript>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Paused: Story = {};
export const SeekToLine: Story = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: /0:18/ }));
  },
};
