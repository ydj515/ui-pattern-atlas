import type { Meta, StoryObj } from "@storybook/react-vite";

import { SlashCommandMenu } from "@/shared/ui/patterns/slash-command-menu/SlashCommandMenu";

const meta = {
  title: "Patterns/Text Input/Slash Command Menu",
  component: SlashCommandMenu,
  args: {
    commands: [
      { id: "heading", label: "제목", hint: "큰 글씨 소제목", keywords: ["heading"] },
      { id: "todo", label: "할 일 목록", hint: "체크 상자", keywords: ["체크", "todo"] },
      { id: "table", label: "표", hint: "행과 열", keywords: ["table"] },
    ],
    labels: {
      input: "본문",
      placeholder: "/를 입력해 블록 추가",
      menu: "블록 명령",
      empty: "일치하는 명령이 없어요",
      count: (count) => `명령 ${count}개`,
    },
    onCommand: () => {},
  },
  decorators: [(Story) => <div className="h-48 w-72">{Story()}</div>],
} satisfies Meta<typeof SlashCommandMenu>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
