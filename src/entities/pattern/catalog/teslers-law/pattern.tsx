import { type Pattern } from "@/entities/pattern/model/pattern";

export const teslersLawPattern: Pattern = {
  slug: "teslers-law",

  kind: "concept",
  name: "Tesler's Law",
  nameKo: "테슬러의 법칙",
  aliases: ["복잡성 보존의 법칙", "우버", "Uber", "teslers law", "conservation of complexity"],
  category: "ux-laws",
  example: {
    service: "우버",
    title: "현재 위치 자동 감지로 출발지 생략",
  },
  summary: "줄일 수 없는 복잡성은 시스템이 대신 떠안는다",
  description:
    "모든 시스템에는 더 이상 줄일 수 없는 일정량의 복잡성이 존재합니다. 사용자가 직접 입력해야 하는 번거로움을 자동 감지·기본값·추천으로 시스템이 흡수하면 화면이 단순해집니다.",
  tags: ["UX 법칙", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/teslers-law/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/teslers-law/TeslersLawDemo").then((m) => m.TeslersLawDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/teslers-law/TeslersLawThumbnail").then(
      (m) => m.TeslersLawThumbnail,
    ),
  loadDemoSource: () => import("@/entities/pattern/catalog/teslers-law/TeslersLawDemo.tsx?raw"),
};
