import { type Pattern } from "@/entities/pattern/model/pattern";

export const goalGradientEffectPattern: Pattern = {
  slug: "goal-gradient-effect",

  kind: "concept",
  name: "Goal-Gradient Effect",
  nameKo: "목표 경사 효과",
  aliases: ["목표 근접 효과", "스탬프 카드", "나이키 런 클럽", "Nike Run Club", "goal gradient"],
  category: "habit-motivation",
  example: {
    service: "나이키 런 클럽",
    title: "주간 목표까지 남은 거리 표시",
  },
  summary: "목표에 가까워질수록 행동 속도가 빨라진다",
  description:
    "목표 지점까지 남은 거리가 줄어들수록 달성 동기가 강해져 행동이 빨라지는 현상입니다. 시작 시점의 진행률을 보여 주거나 남은 단계를 구체적으로 알려 주면 완료율이 높아집니다.",
  tags: ["습관과 동기", "UX 심리"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/goal-gradient-effect/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/goal-gradient-effect/GoalGradientDemo").then(
      (m) => m.GoalGradientDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/goal-gradient-effect/GoalGradientThumbnail").then(
      (m) => m.GoalGradientThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/goal-gradient-effect/GoalGradientDemo.tsx?raw"),
};
