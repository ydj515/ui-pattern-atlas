import { type Pattern } from "@/entities/pattern/model/pattern";

export const parkinsonsLawPattern: Pattern = {
  slug: "parkinsons-law",

  kind: "concept",
  name: "Parkinson's Law",
  nameKo: "파킨슨의 법칙",
  aliases: [
    "작업 시간 팽창",
    "예상 소요 시간",
    "빠른 완료 설계",
    "당근",
    "Karrot",
    "parkinsons law",
    "time boxing UX",
  ],
  category: "ux-laws",
  example: {
    service: "당근",
    title: "동네·거래 장소 기본값과 짧은 단계로 빠른 글 올리기",
  },
  summary: "작업은 완료하기 위해 주어진 시간만큼 끝없이 늘어난다",
  description:
    "범위나 시간 기준이 없는 입력 흐름은 불필요하게 길어지고 미루어지기 쉽습니다. 예상 소요 시간, 명확한 단계 수, 자동 완성을 함께 제공하면 사용자가 훨씬 빠르게 작업을 마칠 수 있습니다.",
  tags: ["UX 법칙", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/parkinsons-law/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/parkinsons-law/ParkinsonsLawDemo").then(
      (m) => m.ParkinsonsLawDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/parkinsons-law/ParkinsonsLawThumbnail").then(
      (m) => m.ParkinsonsLawThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/parkinsons-law/ParkinsonsLawDemo.tsx?raw"),
};
