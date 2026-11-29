import { type Pattern } from "@/entities/pattern/model/pattern";

export const lawOfSimilarityPattern: Pattern = {
  slug: "law-of-similarity",

  kind: "concept",
  name: "Law of Similarity",
  nameKo: "유사성의 법칙",
  aliases: [
    "게슈탈트 유사성",
    "스타일 통일",
    "시각적 일관성",
    "피그마",
    "Figma",
    "gestalt similarity",
    "visual consistency",
  ],
  category: "ux-laws",
  example: {
    service: "피그마",
    title: "상단 툴바에서 공유와 보조 동작의 스타일 위계 통일",
  },
  summary: "모양·색·크기가 비슷한 요소는 서로 같은 기능이나 성격으로 인식된다",
  description:
    "시각적으로 닮은 요소들은 떨어져 있어도 같은 역할이나 카테고리로 묶여 보이는 원리입니다. 같은 기능은 일관된 스타일로 통일하고, 다른 기능은 분명히 다르게 표현해야 혼동을 줄일 수 있습니다.",
  tags: ["UX 법칙", "게슈탈트"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/law-of-similarity/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/law-of-similarity/LawOfSimilarityDemo").then(
      (m) => m.LawOfSimilarityDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/law-of-similarity/LawOfSimilarityThumbnail").then(
      (m) => m.LawOfSimilarityThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/law-of-similarity/LawOfSimilarityDemo.tsx?raw"),
};
