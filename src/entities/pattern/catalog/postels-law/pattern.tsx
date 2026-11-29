import { type Pattern } from "@/entities/pattern/model/pattern";

export const postelsLawPattern: Pattern = {
  slug: "postels-law",

  kind: "concept",
  name: "Postel's Law",
  nameKo: "포스텔의 법칙",
  aliases: [
    "견고함의 원칙",
    "유연한 입력",
    "입력 자동 정리",
    "카카오뱅크",
    "KakaoBank",
    "robustness principle",
    "forgiving input",
  ],
  category: "ux-laws",
  example: {
    service: "카카오뱅크",
    title: "붙여넣은 계좌번호의 하이픈·공백 자동 정리",
  },
  summary: "받는 입력은 너그럽게 허용하고 내보내는 출력은 엄격하게 일관성을 유지한다",
  description:
    "사용자가 하이픈, 공백, 대소문자를 섞어 입력하더라도 불필요하게 오류를 내기보다 시스템이 유연하게 해석·정규화하고, 화면과 데이터 출력은 명확하고 일관된 형식으로 유지하는 원칙입니다.",
  tags: ["UX 법칙", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/postels-law/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/postels-law/PostelsLawDemo").then((m) => m.PostelsLawDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/postels-law/PostelsLawThumbnail").then(
      (m) => m.PostelsLawThumbnail,
    ),
  loadDemoSource: () => import("@/entities/pattern/catalog/postels-law/PostelsLawDemo.tsx?raw"),
};
