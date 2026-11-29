import type { PatternGuide } from "@/entities/pattern/model/pattern";
export const guide: PatternGuide = {
  whenToUse: ["패널 너비가 바뀌어도 자주 쓰는 앞쪽 항목을 유지할 때"],
  whenNotToUse: ["모든 항목을 한 줄에서 직접 탐색해야 할 때"],
  alternatives: [
    { name: "스크롤 탭", slug: "scrollable-tabs", reason: "탭 줄을 좌우로 탐색할 때" },
  ],
  accessibility: ["키보드로 숨은 항목을 선택하고 현재 항목의 이름을 확인할 수 있게 합니다."],
};
