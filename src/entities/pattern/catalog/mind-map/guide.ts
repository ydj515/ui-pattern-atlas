import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  origin:
    "1974년 영국의 토니 부잔(Tony Buzan)이 BBC 방송과 책 《Use Your Head》에서 마인드맵이라는 이름으로 소개해 널리 퍼졌어요.",
  whenToUse: [
    "기획 회의처럼 하나의 주제에서 떠오른 생각을 묶어 가며 정리할 때",
    "생각 사이의 순서보다 어떤 묶음에 속하는지가 중요할 때",
    "가지를 접고 펼치며 지금 다룰 부분만 크게 보고 싶을 때",
  ],
  whenNotToUse: [
    "폴더처럼 깊고 항목이 많은 계층을 탐색할 때(트리 뷰 사용)",
    "생각 사이에 순서나 조건이 있을 때(플로우 차트 사용)",
    "가지가 너무 많아 작은 화면에서 글자가 겹칠 때",
  ],
  alternatives: [
    { name: "트리 뷰", slug: "tree-view", reason: "깊은 계층을 들여쓴 목록으로 탐색할 때" },
    { name: "플로우 차트", slug: "flowchart", reason: "생각이 아니라 순서와 조건을 그릴 때" },
    {
      name: "캔버스 미니맵",
      slug: "minimap",
      reason: "큰 맵을 화면 밖까지 펼쳐 두고 지금 보는 위치를 알려 줄 때",
    },
  ],
  accessibility: [
    "선은 aria-hidden으로 두고, 주제 아래 가지와 아이디어를 중첩 목록으로 만들어 그림과 같은 구조가 읽히게 합니다.",
    "가지는 버튼이고 aria-expanded로 펼침 여부를, aria-controls로 펼쳐지는 목록을 알립니다.",
    "접힌 가지에는 숨은 아이디어 수를 함께 보여 접힌 상태가 색이 아니라 글자로도 보이게 합니다.",
    "모두 펼치기·모두 접기 버튼을 두어 가지를 하나씩 누르지 않아도 전체를 오갈 수 있게 합니다.",
  ],
};
