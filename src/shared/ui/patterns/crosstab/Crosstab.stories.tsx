import type { Meta, StoryObj } from "@storybook/react-vite";

import { Crosstab } from "@/shared/ui/patterns/crosstab/Crosstab";

const amount = (value: number) => value.toLocaleString("ko-KR");

const meta = {
  title: "Patterns/Lists and Tables/Crosstab",
  component: Crosstab,
  args: {
    caption: "지점별 분기 매출(단위: 만 원)",
    corner: "지점",
    rows: ["연남", "망원", "성수"],
    columns: ["1분기", "2분기", "3분기", "4분기"],
    values: [
      [3120, 3480, 3860, 4240],
      [2140, 2380, 2610, 2520],
      [4280, 4710, 5130, 5620],
    ],
    formatValue: amount,
    labels: {
      total: "합계",
      measure: "표시 기준",
      measures: { value: "금액", rowShare: "지점 합계 대비", columnShare: "분기 합계 대비" },
      summary: "3개 지점 · 4개 분기",
      describe: (cell) => `${cell.row} ${cell.column} ${amount(cell.value)}만 원`,
    },
  },
  decorators: [(Story) => <div className="w-96">{Story()}</div>],
} satisfies Meta<typeof Crosstab>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Amounts: Story = {};
export const RowShare: Story = { args: { defaultMeasure: "rowShare" } };
export const ColumnShare: Story = { args: { defaultMeasure: "columnShare" } };
