import type { Meta, StoryObj } from "@storybook/react-vite";

import { ColumnMapping } from "@/shared/ui/patterns/column-mapping/ColumnMapping";

const meta = {
  title: "Patterns/List and Table/Column Mapping",
  component: ColumnMapping,
  args: {
    columns: [
      { name: "이름", sample: "김서연" },
      { name: "연락처", sample: "010-2481-3579" },
      { name: "가입일", sample: "2026-03-14" },
    ],
    fields: [
      { id: "name", label: "고객 이름" },
      { id: "phone", label: "휴대전화 번호" },
    ],
    initialMapping: { name: "이름" },
    placeholder: "열 선택",
    previewLabel: "첫 행 미리보기",
    unmappedLabel: "연결 안 됨",
    progressLabel: (mapped: number, total: number) => `${total}개 중 ${mapped}개 연결`,
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof ColumnMapping>;

export default meta;
type Story = StoryObj<typeof meta>;

export const PartlyMapped: Story = {};
export const Unmapped: Story = { args: { initialMapping: {} } };
export const FullyMapped: Story = { args: { initialMapping: { name: "이름", phone: "연락처" } } };
