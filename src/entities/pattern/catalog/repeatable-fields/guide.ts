import type { PatternGuide } from "@/entities/pattern/model/pattern";
export const guide: PatternGuide = {
  whenToUse: ["행마다 같은 구조를 사용하고 입력할 행 수가 미리 정해지지 않았을 때"],
  whenNotToUse: ["한 값만 여러 개 입력할 때"],
  alternatives: [
    { name: "태그 입력", slug: "tag-input", reason: "짧은 단일 값의 목록을 입력할 때" },
  ],
  accessibility: ["행마다 필드 그룹을 구분하고 삭제 후 다음 동작으로 포커스를 옮깁니다."],
};
