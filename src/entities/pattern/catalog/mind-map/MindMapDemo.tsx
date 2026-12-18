import { MindMap, type MindMapBranch } from "@/shared/ui/patterns/mind-map/MindMap";

// Planning notes for a two-week pop-up store, grouped the way the team talked them through.
const BRANCHES: readonly MindMapBranch[] = [
  { id: "place", label: "장소", ideas: ["연무장길 1층", "40평 단독 매장"] },
  { id: "dates", label: "일정", ideas: ["12월 6일 오픈", "2주 운영"] },
  { id: "promo", label: "홍보", ideas: ["사전 예약 300명", "방문 굿즈 증정"] },
  { id: "budget", label: "예산", ideas: ["임대 900만 원", "제작 300만 원"] },
];

export function MindMapDemo() {
  return (
    <section className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-3">
      <MindMap
        topic="성수 팝업 기획"
        branches={BRANCHES}
        defaultFolded={BRANCHES.map((branch) => branch.id)}
        expandAllLabel="모두 펼치기"
        collapseAllLabel="모두 접기"
        hiddenCount={(count) => `+${count}`}
      />
    </section>
  );
}
