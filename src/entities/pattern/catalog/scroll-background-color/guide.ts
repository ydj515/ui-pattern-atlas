import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "계절, 제품 라인처럼 섹션마다 고유한 색이 있는 소개 페이지",
    "섹션이 바뀌었다는 것을 경계선 없이 부드럽게 알리고 싶을 때",
    "한 화면에 한 섹션씩 보여 주는 긴 스토리 페이지",
  ],
  whenNotToUse: [
    "섹션 색 사이의 밝기 차이가 커서 같은 글자색으로 대비를 지키기 어려울 때",
    "색이 상태나 의미(오류, 경고)를 나타내는 화면",
    "섹션 길이가 짧아 색이 쉴 새 없이 바뀔 때",
  ],
  alternatives: [
    {
      name: "스크롤 등장",
      slug: "scroll-reveal",
      reason: "배경은 그대로 두고 새 섹션의 내용만 나타낼 때",
    },
    { name: "패럴랙스", slug: "parallax", reason: "색 대신 배경 그림의 깊이로 분위기를 낼 때" },
  ],
  accessibility: [
    "섹션 색은 모두 밝은 톤으로 골라, 섞이는 중간색에서도 같은 짙은 글자색이 4.5:1 대비를 지킵니다.",
    "배경색은 장식일 뿐이고 메뉴 이름과 가격은 모두 글로 씁니다.",
    "동작 줄이기에서는 색을 섞지 않고 가장 가까운 섹션의 색으로 바로 바꿉니다.",
    "스크롤 영역은 tabIndex와 이름이 있어 키보드로 내릴 수 있습니다.",
  ],
};
