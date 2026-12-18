import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "홈 화면·대시보드에서 사람마다 중요한 위젯을 더 크게 두고 싶어 할 때",
    "위젯이 크기별로 보여 줄 내용(요약, 비교, 세부 목록)을 단계적으로 갖고 있을 때",
    "격자 위에 놓인 위젯끼리 크기가 칸 단위로 맞아야 할 때",
  ],
  whenNotToUse: [
    "두 영역이 나란히 붙어 한쪽을 넓히면 다른 쪽이 좁아질 때(크기 조절 패널 사용)",
    "정해진 몇 가지 크기만 있을 때(작게·중간·크게 메뉴로 고르는 편이 쉬움)",
    "작은 터치 화면에서 손잡이가 너무 작아 정확히 잡기 어려울 때",
  ],
  alternatives: [
    {
      name: "크기 조절 패널",
      slug: "resizable-split-pane",
      reason: "두 영역 사이의 경계를 옮겨 너비 비율을 바꿀 때",
    },
    {
      name: "벤토 그리드",
      slug: "bento-grid",
      reason: "칸 크기를 디자이너가 정해 두고 바꾸지 않을 때",
    },
  ],
  accessibility: [
    "손잡이는 키보드로 포커스할 수 있는 버튼이며 ←→로 가로, ↑↓로 세로 칸 수를 바꿉니다(WCAG 2.5.7).",
    '손잡이 이름에 현재 크기(가로 1칸 · 세로 1칸)를 넣고, 바뀐 크기는 role="status"로 읽어 줍니다.',
    "커진 위젯에 새로 나타나는 목록에도 이름(분류별 지출)을 붙여 늘어난 내용을 찾기 쉽게 합니다.",
    "움직임 줄이기 설정에서는 크기가 바뀌는 애니메이션 없이 바로 바뀝니다.",
  ],
};
