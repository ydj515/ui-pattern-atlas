import type { Meta, StoryObj } from "@storybook/react-vite";

import { DragToGroup, type GroupableItem } from "@/shared/ui/patterns/drag-to-group/DragToGroup";

const app = (id: string, name: string, tone: string): GroupableItem => ({
  id,
  name,
  icon: <span className={`block size-full ${tone}`} />,
});
const subway = app("subway", "지하철", "bg-emerald-500");
const bus = app("bus", "버스", "bg-sky-500");
const memo = app("memo", "메모", "bg-amber-400");
const music = app("music", "음악", "bg-fuchsia-500");

const meta = {
  title: "Patterns/Gestures/Group by Drag and Drop",
  component: DragToGroup,
  args: {
    entries: [subway, bus, memo, music].map((item) => ({ kind: "item", item })),
    onChange: () => {},
    labels: {
      board: "앱",
      instructions: "Enter로 집고 방향키로 묶을 앱을 고른 뒤 Enter. Esc는 취소",
      newGroup: "새 그룹",
      groupButton: (name, count) => `${name}, 앱 ${count}개`,
      nameField: "그룹 이름",
      close: "닫기",
      picked: (name) => `${name} 집음`,
      over: (name) => `${name} 위`,
      created: (group, names) => `${group} 만듦 · ${names.join(", ")}`,
      added: (name, group) => `${name} → ${group}`,
      cancelled: (name) => `${name} 제자리`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof DragToGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Ungrouped: Story = {};
export const WithGroup: Story = {
  args: {
    entries: [
      { kind: "group", group: { id: "group-subway", name: "교통", items: [subway, bus] } },
      { kind: "item", item: memo },
      { kind: "item", item: music },
    ],
  },
};
