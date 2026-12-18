import {
  SwimlaneDiagram,
  type SwimlaneLane,
  type SwimlaneStep,
} from "@/shared/ui/patterns/swimlane-diagram/SwimlaneDiagram";

const LANES: readonly SwimlaneLane[] = [
  { id: "customer", label: "고객" },
  { id: "florist", label: "꽃집" },
  { id: "rider", label: "배송 기사" },
];

// Same-day bouquet delivery: the florist sends a photo for approval before wrapping.
const STEPS: readonly SwimlaneStep[] = [
  { id: "order", lane: "customer", label: "주문" },
  { id: "make", lane: "florist", label: "제작" },
  { id: "photo", lane: "customer", label: "사진 확인" },
  { id: "wrap", lane: "florist", label: "포장" },
  { id: "pickup", lane: "rider", label: "픽업" },
  { id: "deliver", lane: "rider", label: "배달" },
];

export function SwimlaneDiagramDemo() {
  return (
    <section className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-3">
      <SwimlaneDiagram
        title="꽃다발 당일 배송"
        lanes={LANES}
        steps={STEPS}
        labels={{ prev: "이전", next: "다음", steps: "진행 순서" }}
        describe={({ index, total, lane, label, from }) =>
          `${index + 1}/${total} · ${lane} ${label}${from ? ` · ${from}에서 넘어옴` : ""}`
        }
      />
    </section>
  );
}
