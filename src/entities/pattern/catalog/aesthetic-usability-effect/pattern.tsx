import { type Pattern } from "@/entities/pattern/model/pattern";

export const aestheticUsabilityEffectPattern: Pattern = {
  slug: "aesthetic-usability-effect",

  kind: "concept",
  name: "Aesthetic-Usability Effect",
  nameKo: "심미적 사용성 효과",
  aliases: ["시각적 완성도", "캔바", "Canva", "aesthetic usability effect"],
  category: "ux-laws",
  example: {
    service: "캔바",
    title: "여백과 위계를 맞춘 템플릿 카드",
  },
  summary: "보기 좋게 정돈된 화면은 더 쓰기 쉽게 느껴진다",
  description:
    "같은 기능이라도 여백·정렬·위계가 잘 정돈된 화면은 사용자가 더 사용하기 쉽고 신뢰할 만하다고 느끼는 현상입니다. 단, 미관이 실제 사용성 결함을 대신할 수는 없습니다.",
  tags: ["UX 법칙", "UX 심리"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/aesthetic-usability-effect/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/aesthetic-usability-effect/AestheticUsabilityDemo").then(
      (m) => m.AestheticUsabilityDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/aesthetic-usability-effect/AestheticUsabilityThumbnail").then(
      (m) => m.AestheticUsabilityThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/aesthetic-usability-effect/AestheticUsabilityDemo.tsx?raw"),
};
