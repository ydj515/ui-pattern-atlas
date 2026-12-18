import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "관리 도구처럼 최상위 영역이 4~8개이고 영역마다 하위 페이지가 여럿일 때",
    "한 영역 안의 페이지를 자주 오가고, 다른 영역으로는 가끔 넘어갈 때",
    "한 열에 모두 펼치면 너무 길어 현재 위치가 묻힐 때",
  ],
  whenNotToUse: [
    "하위 페이지가 거의 없어 영역만 오가면 될 때(네비게이션 레일 사용)",
    "영역이 두세 개뿐이라 한 열에서 그룹을 접고 펴는 편이 단순할 때(사이드바 사용)",
    "본문 폭이 좁은 화면이라 두 열이 공간을 너무 많이 차지할 때",
  ],
  alternatives: [
    {
      name: "사이드바",
      slug: "sidebar-navigation",
      reason: "한 열 안에서 그룹을 접고 펴 하위 메뉴를 보일 때",
    },
    {
      name: "네비게이션 레일",
      slug: "navigation-rail",
      reason: "하위 메뉴 없이 아이콘 열만으로 최상위 목적지를 바꿀 때",
    },
    {
      name: "메가 메뉴",
      slug: "mega-menu",
      reason: "상단에서 여러 영역의 하위 메뉴를 한 번에 펼쳐 보일 때",
    },
  ],
  accessibility: [
    "두 열은 각각 이름이 있는 nav(가게 관리, 상품)라 화면 낭독기의 랜드마크 목록에서 구분됩니다.",
    '현재 영역은 aria-current="true", 현재 페이지는 aria-current="page"로 알리고 배경색으로도 표시합니다.',
    "아이콘 열에도 짧은 이름을 늘 보이게 둬 아이콘만으로 뜻을 짐작하게 하지 않습니다.",
    "모든 항목은 링크라 Tab으로 아이콘 열에서 둘째 열로 순서대로 이동합니다.",
  ],
};
