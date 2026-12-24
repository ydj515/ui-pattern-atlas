import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "홈 화면·대시보드처럼 위젯을 정해진 칸 위에 자유롭게 배치할 때",
    "손으로 대충 놓아도 줄이 맞아 화면이 흐트러지지 않아야 할 때",
    "칸 하나에 위젯 하나만 들어가 겹치면 안 될 때",
  ],
  whenNotToUse: [
    "목록 안에서 순서만 바꿀 때(순서 바꾸기 목록 사용)",
    "도형·이미지를 픽셀 단위로 놓아야 하는 그림 편집 도구일 때(자유 배치에 보조선 사용)",
    "칸이 많지 않아 옮길 곳을 메뉴에서 고르는 편이 빠를 때",
  ],
  alternatives: [
    {
      name: "순서 바꾸기 목록",
      slug: "sortable-list",
      reason: "한 줄로 늘어선 항목의 순서만 바꿀 때",
    },
    {
      name: "드래그 앤 드롭",
      slug: "drag-and-drop",
      reason: "칸 위치가 아니라 놓는 영역이 의미를 가질 때",
    },
  ],
  accessibility: [
    "Enter나 Space로 위젯을 집고 방향키로 한 칸씩 옮긴 뒤 다시 Enter로 놓으며, Esc는 원래 자리로 돌립니다(WCAG 2.5.7).",
    '집기·이동·놓기 결과(날씨 → 2행 3열)를 role="status"로 읽어 줍니다.',
    "위젯 이름에 표시된 값과 현재 칸을 함께 넣어 내용과 위치를 모두 알 수 있습니다.",
    "놓을 칸은 테두리와 배경으로, 다른 위젯이 있는 칸은 다른 색으로 구분하고 놓으면 제자리로 돌아갑니다.",
    "움직임 줄이기 설정에서는 칸으로 미끄러지는 애니메이션 없이 바로 놓입니다.",
  ],
};
