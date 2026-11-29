import type { PatternGuide } from "@/entities/pattern/model/pattern";
export const guide: PatternGuide = {
  whenToUse: ["가져오는 파일마다 열 이름이나 순서가 다를 때"],
  whenNotToUse: ["미리 정해진 형식으로만 파일을 받을 때"],
  alternatives: [
    { name: "데이터 테이블", slug: "data-table", reason: "이미 정의된 열의 데이터를 읽을 때" },
  ],
  accessibility: ["대상 필드를 선택 상자의 레이블로 제공하고 미리보기 변경을 알립니다."],
};
