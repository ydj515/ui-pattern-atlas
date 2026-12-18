import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  origin:
    "아일랜드 기술자 매슈 생키(Matthew H. P. R. Sankey)가 1898년 증기기관의 에너지가 어디로 빠져나가는지 화살표 굵기로 그린 그림에서 이름을 따왔어요.",
  whenToUse: [
    "주문·방문·예산처럼 정해진 양이 여러 갈래로 나뉘고 다시 모이는 경로를 보여 줄 때",
    "어느 경로가 가장 굵은지, 어디서 많이 새는지(취소·이탈)를 한눈에 찾아야 할 때",
    "단계가 두세 개이고 단계마다 갈래가 몇 개뿐이라 띠가 엉키지 않을 때",
  ],
  whenNotToUse: [
    "한 줄로 이어지는 단계에서 다음 단계로 넘어가는 비율만 볼 때(퍼널 분석 사용)",
    "갈래가 수십 개라 가는 띠가 겹쳐 읽히지 않을 때",
    "흐름 없이 항목별 크기만 비교할 때(막대 그래프 사용)",
  ],
  alternatives: [
    {
      name: "퍼널 분석",
      slug: "funnel-analysis",
      reason: "갈래 없이 한 줄로 이어지는 단계의 전환율을 볼 때",
    },
    {
      name: "트리맵",
      slug: "treemap",
      reason: "흐름 대신 전체 안에서 각 항목이 차지하는 크기를 볼 때",
    },
    {
      name: "막대 그래프",
      slug: "bar-chart",
      reason: "경로를 생략하고 단계별 건수만 정확히 비교할 때",
    },
  ],
  accessibility: [
    "단계마다 Tab으로 갈 수 있게 하고 '배달 280건 · 들어옴 배달앱 220건 · 나감 취소 26건'처럼 들어오고 나간 흐름을 이름으로 읽어 줍니다.",
    "포커스나 포인터가 닿으면 관련 띠만 진하게 하고 나머지는 흐리게 해, 색 대비가 약해도 밝기 차이로 구분되게 합니다.",
    "띠의 굵기만으로 값을 전하지 않고 단계 옆에 건수를 적으며, 표로 보기에 출발·도착·건수를 모두 둡니다.",
  ],
};
