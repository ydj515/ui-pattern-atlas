import type { Meta, StoryObj } from "@storybook/react-vite";

import { EditConflict } from "@/shared/ui/patterns/edit-conflict/EditConflict";

const meta = {
  title: "Patterns/Risky actions/Edit Conflict",
  component: EditConflict,
  args: {
    fields: [
      { id: "title", label: "제목" },
      { id: "discount", label: "할인율" },
    ],
    base: { title: "겨울 니트 기획전", discount: "10%" },
    initialDraft: { title: "연말 니트 기획전", discount: "10%" },
    theirs: { title: "겨울 니트 특가전", discount: "20%" },
    theirAuthor: "지수",
    theirVersion: 3,
    labels: {
      save: "저장",
      saveResolved: "고른 내용으로 저장",
      conflict: (author) => `${author}님이 먼저 저장했어요. 겹친 칸을 골라 주세요`,
      mine: "내 수정",
      theirs: (author) => `${author} 수정`,
      merged: (fieldLabels, author) => `${fieldLabels.join(", ")}은 ${author}님 수정을 반영해요`,
      saved: (version) => `버전 ${version}로 저장했어요`,
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof EditConflict>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Editing: Story = {};
export const NothingToMerge: Story = {
  args: { theirs: { title: "겨울 니트 기획전", discount: "10%" } },
};
