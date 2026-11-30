import type { Meta, StoryObj } from "@storybook/react-vite";

import { CandlestickChart } from "@/shared/ui/patterns/candlestick-chart/CandlestickChart";

const meta = {
  title: "Patterns/Data Viz/Candlestick Chart",
  component: CandlestickChart,
  args: {
    candles: [
      { label: "12/1", open: 51200, high: 52400, low: 50800, close: 52100 },
      { label: "12/2", open: 52100, high: 52600, low: 51300, close: 51500 },
      { label: "12/3", open: 51500, high: 53200, low: 51400, close: 53000 },
      { label: "12/4", open: 53000, high: 53800, low: 52500, close: 52700 },
      { label: "12/7", open: 52700, high: 54500, low: 52600, close: 54200 },
    ],
    labels: {
      title: "한강전자 일봉",
      keyboardHint: "좌우 화살표로 날짜 보기",
      rise: "상승",
      fall: "하락",
      open: "시가",
      high: "고가",
      low: "저가",
      close: "종가",
      table: "표로 보기",
    },
  },
  decorators: [(Story) => <div className="w-80">{Story()}</div>],
} satisfies Meta<typeof CandlestickChart>;
export default meta;
type Story = StoryObj<typeof meta>;

export const KoreanColors: Story = {};
export const GlobalColors: Story = { args: { colors: "global" } };
