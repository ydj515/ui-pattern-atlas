import type { Meta, StoryObj } from "@storybook/react-vite";

import { GanttChart } from "@/shared/ui/patterns/gantt-chart/GanttChart";

const meta = {
  title: "Patterns/Data Viz/Gantt Chart",
  component: GanttChart,
  args: {
    span: 20,
    tasks: [
      { id: "plan", name: "기획", start: 0, days: 3 },
      { id: "design", name: "디자인", start: 3, days: 4, after: "plan" },
      { id: "build", name: "개발", start: 7, days: 6, after: "design" },
      { id: "qa", name: "QA", start: 13, days: 3, after: "build" },
    ],
    labels: {
      title: "앱 출시 일정",
      resize: (task) => `${task} 기간`,
      day: (index) => `12/${index + 1}`,
      status: ({ lastDay, pushed }) =>
        `${pushed.map((task) => task.name).join(", ") || "밀린 작업 없음"} · 끝나는 날 12월 ${lastDay + 1}일`,
      table: "표로 보기",
      task: "작업",
      period: "기간",
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof GanttChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const OnPlan: Story = {};
export const Delayed: Story = {
  args: {
    tasks: [
      { id: "plan", name: "기획", start: 0, days: 3 },
      { id: "design", name: "디자인", start: 3, days: 6, after: "plan" },
      { id: "build", name: "개발", start: 7, days: 6, after: "design" },
      { id: "qa", name: "QA", start: 13, days: 3, after: "build" },
    ],
  },
};
