import { type Pattern } from "@/entities/pattern/model/pattern";

export const variableRewardPattern: Pattern = {
  slug: "variable-reward",

  kind: "concept",
  name: "Variable Reward",
  nameKo: "가변 보상",
  aliases: ["변동 보상", "예측 불가능한 보상", "틱톡", "TikTok", "variable reward"],
  category: "habit-motivation",
  example: {
    service: "틱톡",
    title: "넘길 때마다 달라지는 추천 피드",
  },
  summary: "예측할 수 없는 새 보상이 반복 탐색을 유도한다",
  description:
    "매번 똑같은 결과보다 다음에 무엇이 나올지 알 수 없는 보상이 기대감을 높여 반복 행동을 끌어냅니다. 발견의 즐거움을 주되 끝없는 스크롤로 피로해지지 않게 휴식 지점을 함께 둬야 합니다.",
  tags: ["습관과 동기", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/variable-reward/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/variable-reward/VariableRewardDemo").then(
      (m) => m.VariableRewardDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/variable-reward/VariableRewardThumbnail").then(
      (m) => m.VariableRewardThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/variable-reward/VariableRewardDemo.tsx?raw"),
};
