import type { PatternGuide } from "@/entities/pattern/model/pattern";
export const guide: PatternGuide = {
  whenToUse: ["같은 조건 집합으로 교집합과 합집합을 구성할 때"],
  whenNotToUse: ["검색 조건 하나만 선택할 때"],
  alternatives: [
    {
      name: "검색 결과 필터",
      slug: "search-filters",
      reason: "고정된 조건으로 검색 결과를 좁힐 때",
    },
  ],
  accessibility: ["논리 연산자를 쉬운 문구로 표시하고 대상 건수를 상태로 전달합니다."],
};
