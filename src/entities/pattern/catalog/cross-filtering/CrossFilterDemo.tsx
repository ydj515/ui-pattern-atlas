import { useState } from "react";

import {
  CrossFilter,
  type CrossFilterCategory,
} from "@/shared/ui/patterns/cross-filtering/CrossFilter";

const DAYS = ["월", "화", "수", "목", "금", "토", "일"];
const MENUS = ["커피", "음료", "디저트", "원두"];

// This week's sales per store in 만 원 (Monday to Sunday), average ticket in 원, menu shares in %.
const STORES = [
  { label: "연남", daily: [52, 48, 50, 55, 68, 96, 90], ticket: 7800, shares: [46, 18, 30, 6] },
  { label: "성수", daily: [88, 92, 90, 94, 98, 70, 62], ticket: 6900, shares: [64, 20, 12, 4] },
  { label: "망원", daily: [34, 32, 36, 35, 40, 58, 61], ticket: 8400, shares: [34, 14, 40, 12] },
  { label: "합정", daily: [48, 46, 47, 50, 60, 62, 55], ticket: 7400, shares: [50, 22, 22, 6] },
] as const;

const CATEGORIES: readonly CrossFilterCategory[] = STORES.map((store) => {
  const value = store.daily.reduce((sum, amount) => sum + amount, 0) * 10000;
  return {
    label: store.label,
    value,
    count: Math.round(value / store.ticket),
    trend: store.daily.map((amount) => amount * 10000),
    breakdown: store.shares.map((share) => (value * share) / 100),
  };
});

const LABELS = {
  categories: "매장별 매출",
  value: "매출",
  count: "주문",
  average: "객단가",
  trend: "요일별 매출",
  breakdown: "메뉴별 비중",
  clear: "전체 보기",
  status: (store: string | null, share: number) =>
    store
      ? `${store} 매장만 보는 중 · 전체 매출의 ${Math.round(share * 100)}%`
      : `이번 주 전체 매장 ${STORES.length}곳`,
};

export function CrossFilterDemo() {
  const [store, setStore] = useState<string | null>(null);
  return (
    <section
      aria-label="카페 매출 대시보드"
      className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-3"
    >
      <CrossFilter
        categories={CATEGORIES}
        trendLabels={DAYS}
        breakdownLabels={MENUS}
        selected={store}
        onSelectedChange={setStore}
        labels={LABELS}
        format={(won) => `${Math.round(won / 10000).toLocaleString("ko-KR")}만 원`}
        formatCount={(orders) => `${orders.toLocaleString("ko-KR")}건`}
        formatAverage={(won) => `${(Math.round(won / 10) * 10).toLocaleString("ko-KR")}원`}
      />
    </section>
  );
}
