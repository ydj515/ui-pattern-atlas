import { type Pattern } from "@/entities/pattern/model/pattern";

export const lawOfCommonRegionPattern: Pattern = {
  slug: "law-of-common-region",

  kind: "concept",
  name: "Law of Common Region",
  nameKo: "공통 영역의 법칙",
  aliases: [
    "게슈탈트 공통 영역",
    "영역 묶기",
    "박스 그룹핑",
    "네이버 지도",
    "Naver Map",
    "gestalt common region",
    "enclosure principle",
  ],
  category: "ux-laws",
  example: {
    service: "네이버 지도",
    title: "장소 정보와 길찾기를 별도 카드 영역으로 분리",
  },
  summary: "같은 테두리나 배경 영역 안에 담긴 요소들은 하나의 그룹으로 인식된다",
  description:
    "테두리, 배경색, 카드처럼 명확한 경계 안에 함께 놓인 요소들은 서로 관련된 묶음으로 인식되는 원리입니다. 밀도가 높은 화면에서 정보 블록을 빠르고 분명하게 분리하는 데 효과적입니다.",
  tags: ["UX 법칙", "게슈탈트"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/law-of-common-region/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/law-of-common-region/LawOfCommonRegionDemo").then(
      (m) => m.LawOfCommonRegionDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/law-of-common-region/LawOfCommonRegionThumbnail").then(
      (m) => m.LawOfCommonRegionThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/law-of-common-region/LawOfCommonRegionDemo.tsx?raw"),
};
