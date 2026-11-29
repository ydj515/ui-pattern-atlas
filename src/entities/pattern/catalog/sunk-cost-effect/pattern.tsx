import { type Pattern } from "@/entities/pattern/model/pattern";

export const sunkCostEffectPattern: Pattern = {
  slug: "sunk-cost-effect",

  kind: "concept",
  name: "Sunk Cost Effect",
  nameKo: "매몰 비용 효과",
  aliases: ["매몰 비용의 오류", "연속 기록", "깃허브", "GitHub", "sunk cost fallacy", "streak"],
  category: "habit-motivation",
  example: {
    service: "깃허브",
    title: "매일 쌓아 온 잔디(커밋) 기록 이어 가기",
  },
  summary: "이미 들인 시간과 노력이 아까워 행동을 계속 이어 간다",
  description:
    "지금까지 투자한 시간·기록·연속 달성 일수가 눈에 보이면 그것을 끊지 않으려고 꾸준히 행동을 이어 가는 경향입니다. 긍정적인 습관 형성을 돕되 쉬는 날에 과도한 죄책감을 주지 않아야 합니다.",
  tags: ["습관과 동기", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/sunk-cost-effect/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/sunk-cost-effect/SunkCostDemo").then((m) => m.SunkCostDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/sunk-cost-effect/SunkCostThumbnail").then(
      (m) => m.SunkCostThumbnail,
    ),
  loadDemoSource: () => import("@/entities/pattern/catalog/sunk-cost-effect/SunkCostDemo.tsx?raw"),
};
