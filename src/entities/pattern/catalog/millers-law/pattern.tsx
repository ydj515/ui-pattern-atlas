import { type Pattern } from "@/entities/pattern/model/pattern";

export const millersLawPattern: Pattern = {
  slug: "millers-law",

  kind: "concept",
  name: "Miller's Law",
  nameKo: "밀러의 법칙",
  aliases: ["청킹", "7±2 법칙", "스트라이프", "Stripe", "millers law", "chunking"],
  category: "ux-laws",
  example: {
    service: "스트라이프",
    title: "카드 번호 4자리씩 끊어 보여 주기",
  },
  summary: "한 번에 기억할 수 있는 정보는 7±2개 안팎이다",
  description:
    "사람의 작업 기억에는 한계가 있어 긴 숫자나 메뉴를 한꺼번에 나열하면 읽기 어렵습니다. 카드 번호를 4자리씩 끊듯 정보를 의미 있는 묶음(청크)으로 나누면 훨씬 쉽게 파악하고 확인합니다.",
  tags: ["UX 법칙", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/millers-law/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/millers-law/MillersLawDemo").then((m) => m.MillersLawDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/millers-law/MillersLawThumbnail").then(
      (m) => m.MillersLawThumbnail,
    ),
  loadDemoSource: () => import("@/entities/pattern/catalog/millers-law/MillersLawDemo.tsx?raw"),
};
