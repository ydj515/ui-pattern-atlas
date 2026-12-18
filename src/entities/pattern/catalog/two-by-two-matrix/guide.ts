import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "개선 과제나 아이디어를 영향도와 노력처럼 두 기준으로 나눠 우선순위를 정할 때",
    "회의에서 항목을 옮겨 가며 어느 칸에 둘지 함께 합의해야 할 때",
    "정확한 점수보다 높다·낮다 정도의 판단으로 충분할 때",
  ],
  whenNotToUse: [
    "두 기준의 값이 숫자로 있어 정확한 위치가 중요할 때(산점도 사용)",
    "기준이 셋 이상이거나 칸이 넷으로 나뉘지 않을 때",
    "진행 상태에 따라 항목을 옮기는 작업 관리일 때(칸반 보드 사용)",
  ],
  alternatives: [
    { name: "산점도", slug: "scatter-plot", reason: "두 기준을 숫자로 재어 정확한 위치에 찍을 때" },
    {
      name: "칸반 보드",
      slug: "kanban-board",
      reason: "우선순위가 아니라 진행 단계에 따라 카드를 옮길 때",
    },
    {
      name: "벤 다이어그램",
      slug: "venn-diagram",
      reason: "구역이 아니라 겹치는 집합을 보여 줄 때",
    },
  ],
  accessibility: [
    "네 칸은 각각 제목이 붙은 목록으로 만들고, 제목에 두 기준의 높고 낮음을 함께 넣어 칸의 뜻이 위치 없이도 읽히게 합니다.",
    "드래그만으로 옮기게 하지 말고 항목에 초점을 둔 채 방향키로 옆 칸이나 위아래 칸으로 옮길 수 있게 합니다.",
    '옮긴 항목은 새 칸에서도 초점을 유지하고, 옮긴 결과를 role="status"로 알려 줍니다.',
    "추천 칸은 색만으로 표시하지 말고 바로 하기처럼 칸 이름으로 뜻을 함께 전합니다.",
  ],
};
