import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "전체 → 매장 → 메뉴처럼 데이터가 단계로 나뉘고, 큰 덩어리부터 보며 원인을 좁혀 갈 때",
    "한 화면에 모든 단계를 펼치면 막대가 너무 많아 읽기 어려울 때",
    "어느 단계에 있는지와 어떻게 돌아가는지를 경로로 함께 보여 줄 수 있을 때",
  ],
  whenNotToUse: [
    "서로 다른 매장의 메뉴처럼 하위 항목끼리 나란히 비교해야 할 때(누적 막대 그래프 사용)",
    "단계가 하나뿐이라 들어갈 곳이 없을 때(막대 그래프 사용)",
    "고른 범주로 다른 차트와 지표를 함께 바꿔야 할 때(크로스 필터링 사용)",
  ],
  alternatives: [
    {
      name: "크로스 필터링",
      slug: "cross-filtering",
      reason: "막대를 고르면 같은 화면의 다른 지표와 차트가 그 범주로 좁혀질 때",
    },
    {
      name: "트리맵",
      slug: "treemap",
      reason: "단계를 오가지 않고 전체 안에서 각 항목이 차지하는 크기를 한눈에 볼 때",
    },
    {
      name: "누적 막대 그래프",
      slug: "stacked-bar-chart",
      reason: "상위 범주마다 하위 구성을 한 막대 안에 나란히 비교할 때",
    },
  ],
  accessibility: [
    "들어갈 수 있는 막대만 button으로 두고, 화면에서 숨긴 글자로 '메뉴 분류별 매출 보기'처럼 열리는 내용을 알립니다.",
    "아래 단계로 들어가면 새 차트 제목으로 초점을 옮겨, 사라진 버튼에 초점이 남지 않게 합니다.",
    "경로는 nav 안의 목록으로 두고 현재 단계에 aria-current를 붙이며, 위로 돌아오면 지나온 막대로 초점을 돌려줍니다.",
    '이동할 때마다 현재 경로와 막대 수를 role="status"로 알립니다.',
  ],
};
