import {
  FishboneDiagram,
  type FishboneCategory,
} from "@/shared/ui/patterns/fishbone-diagram/FishboneDiagram";

// Causes the café team listed for slow weekend pick-ups, grouped by 사람·방법·설비·재료.
const CATEGORIES: readonly FishboneCategory[] = [
  { id: "people", label: "사람", causes: ["주말 인원 2명 부족", "신입 교육 미완료"] },
  { id: "method", label: "방법", causes: ["배달 주문 먼저 처리", "주문표 손으로 작성"] },
  { id: "machine", label: "설비", causes: ["그라인더 1대뿐", "주문 알림음 작음"] },
  { id: "material", label: "재료", causes: ["오후 우유 품절", "컵 뚜껑 재고 부족"] },
];

export function FishboneDiagramDemo() {
  return (
    <section className="w-full max-w-sm space-y-2 rounded-xl border border-slate-200 bg-white p-3">
      <h3 className="text-sm font-semibold text-slate-900">망원점 원인 분석</h3>
      <FishboneDiagram
        problem="주말 픽업 대기 25분"
        categories={CATEGORIES}
        categoriesLabel="원인 범주"
      />
    </section>
  );
}
