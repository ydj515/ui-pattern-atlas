import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "홈 화면의 앱, 즐겨찾기, 보드의 카드처럼 늘어선 항목을 사람이 직접 묶어 정리할 때",
    "어떤 항목끼리 묶을지 정해진 분류가 없고 쓰는 사람마다 다를 때",
    "묶은 뒤에도 그룹에 항목을 하나씩 더 넣는 일이 잦을 때",
  ],
  whenNotToUse: [
    "여러 항목을 한 번에 골라 묶어야 할 때(체크박스로 고른 뒤 일괄 작업 사용)",
    "폴더 안에 폴더를 두는 깊은 구조일 때(트리 뷰 사용)",
    "항목을 옮기기만 하고 묶을 일은 없는 화면일 때(드래그 앤 드롭 사용)",
  ],
  alternatives: [
    {
      name: "일괄 작업",
      slug: "bulk-actions",
      reason: "여러 항목을 고른 뒤 한 번에 그룹으로 묶을 때",
    },
    {
      name: "드래그 앤 드롭",
      slug: "drag-and-drop",
      reason: "항목을 정해진 영역으로 옮기기만 할 때",
    },
    { name: "트리 뷰", slug: "tree-view", reason: "그룹 안에 그룹을 둬야 할 만큼 구조가 깊을 때" },
  ],
  accessibility: [
    "Enter나 Space로 앱을 집고 방향키로 묶을 대상을 고른 뒤 다시 Enter로 놓으며, Esc는 취소합니다(WCAG 2.5.7).",
    '집은 앱과 대상, 결과(새 그룹 만듦 · 지하철, 버스)를 role="status"로 읽어 줍니다.',
    "놓으면 끈 앱이 사라지므로 포커스를 새 그룹으로 옮겨 키보드 위치를 잃지 않게 합니다.",
    "그룹은 aria-expanded를 가진 버튼이고, 이름에 담긴 앱 수를 함께 읽어 줍니다.",
    "그룹 이름 입력란에는 aria-label을 붙이고 기본 이름은 placeholder로 보여 줍니다.",
  ],
};
