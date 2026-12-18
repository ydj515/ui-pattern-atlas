import { WhatIfSlider, type WhatIfValues } from "@/shared/ui/patterns/what-if-slider/WhatIfSlider";

const DAYS = 30;
const count = (orders: number) => `${orders}건`;
const won = (price: number) => `${price.toLocaleString("ko-KR")}원`;
const manwon = (amount: number) => `${Math.round(amount / 10000).toLocaleString("ko-KR")}만 원`;

// Next month's sales at 성수 = orders a day × average ticket × 30 days.
const ASSUMPTIONS = [
  { id: "orders", label: "하루 주문", min: 80, max: 180, step: 5, baseline: 120, format: count },
  { id: "price", label: "객단가", min: 5000, max: 9000, step: 100, baseline: 7000, format: won },
];
const sales = (values: WhatIfValues) => (values.orders ?? 0) * (values.price ?? 0) * DAYS;

function describe(values: WhatIfValues, scenario: number, baseline: number) {
  const formula = `${count(values.orders ?? 0)} × ${won(values.price ?? 0)} × ${DAYS}일`;
  const diff = scenario - baseline;
  if (Math.abs(diff) < 10000) return `지금 그대로 · ${formula}`;
  const percent = Math.round((Math.abs(diff) / baseline) * 100);
  return diff > 0
    ? `지금보다 ${manwon(diff)} 많음(+${percent}%) · ${formula}`
    : `지금보다 ${manwon(-diff)} 적음(−${percent}%) · ${formula}`;
}

export function WhatIfSliderDemo() {
  return (
    <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-4">
      <WhatIfSlider
        title="다음 달 성수 매출 예상"
        assumptions={ASSUMPTIONS}
        compute={sales}
        format={manwon}
        scaleMax={180 * 9000 * DAYS}
        labels={{
          baseline: "지금 그대로",
          scenario: "바꾼 가정",
          reset: "되돌리기",
          status: describe,
        }}
      />
    </div>
  );
}
