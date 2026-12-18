import { SankeyDiagram } from "@/shared/ui/patterns/sankey-diagram/SankeyDiagram";

// This week's orders at 성수: where each order came in, how it was handed over, how it ended.
const NODES = [
  { id: "app", label: "자체 앱", column: 0 },
  { id: "delivery-app", label: "배달앱", column: 0 },
  { id: "kiosk", label: "키오스크", column: 0 },
  { id: "pickup", label: "픽업", column: 1 },
  { id: "delivery", label: "배달", column: 1 },
  { id: "dine-in", label: "매장 식사", column: 1 },
  { id: "done", label: "완료", column: 2 },
  { id: "cancelled", label: "취소", column: 2 },
];

const LINKS = [
  { source: "app", target: "pickup", value: 180 },
  { source: "app", target: "delivery", value: 60 },
  { source: "delivery-app", target: "delivery", value: 220 },
  { source: "kiosk", target: "pickup", value: 150 },
  { source: "kiosk", target: "dine-in", value: 250 },
  { source: "pickup", target: "done", value: 322 },
  { source: "pickup", target: "cancelled", value: 8 },
  { source: "delivery", target: "done", value: 254 },
  { source: "delivery", target: "cancelled", value: 26 },
  { source: "dine-in", target: "done", value: 248 },
  { source: "dine-in", target: "cancelled", value: 2 },
];

export function SankeyDiagramDemo() {
  return (
    <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-3">
      <SankeyDiagram
        title="이번 주 성수 주문 흐름"
        nodes={NODES}
        links={LINKS}
        format={(orders) => `${orders.toLocaleString("ko-KR")}건`}
        labels={{
          incoming: "들어옴",
          outgoing: "나감",
          idle: "주문 860건 중 취소 36건",
          share: (source, percent) => `${source} 주문의 ${percent}%`,
          table: "표로 보기",
          from: "출발",
          to: "도착",
          amount: "주문",
        }}
      />
    </div>
  );
}
