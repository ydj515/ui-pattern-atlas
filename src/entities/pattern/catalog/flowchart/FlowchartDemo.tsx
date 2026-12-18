import { Flowchart, type FlowNode } from "@/shared/ui/patterns/flowchart/Flowchart";

// Refund desk rules: late requests can only be exchanged, opened items lose the return fee.
const NODES: readonly FlowNode[] = [
  { id: "request", kind: "start", label: "환불 요청 접수", x: 100, y: 18, next: "days" },
  {
    id: "days",
    kind: "decision",
    label: "구매 7일 이내인가요?",
    x: 100,
    y: 70,
    yes: "opened",
    no: "exchange",
  },
  { id: "exchange", kind: "end", label: "교환만 안내", x: 295, y: 70 },
  {
    id: "opened",
    kind: "decision",
    label: "포장을 뜯었나요?",
    x: 100,
    y: 124,
    yes: "fee",
    no: "full",
  },
  { id: "fee", kind: "end", label: "배송비 차감 후 환불", x: 295, y: 124 },
  { id: "full", kind: "end", label: "전액 환불", x: 100, y: 178 },
];

export function FlowchartDemo() {
  return (
    <section className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-3">
      <Flowchart
        title="환불 요청 처리"
        nodes={NODES}
        startId="request"
        width={370}
        height={196}
        labels={{ yes: "예", no: "아니오", restart: "처음부터", steps: "단계와 갈림길" }}
        describeEnd={(label) => `결과: ${label}`}
      />
    </section>
  );
}
