import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "매장·지역·채널처럼 몇 개로 나뉜 범주마다 같은 지표를 따로 봐야 할 때",
    "한 화면의 지표와 차트가 같은 데이터를 나눠 보여 줘, 한 범주를 고르면 모두 따라가야 할 때",
    "필터 메뉴를 따로 여는 것보다 차트에서 바로 고르는 편이 빠를 때",
  ],
  whenNotToUse: [
    "날짜처럼 이어지는 값에서 구간을 고를 때(차트 구간 선택 사용)",
    "범주가 수십 개라 막대로 다 보여 줄 수 없을 때(검색 결과 필터 사용)",
    "차트끼리 서로 다른 데이터를 보여 줘 한쪽 선택이 다른 쪽에 의미가 없을 때",
  ],
  alternatives: [
    {
      name: "차트 구간 선택",
      slug: "chart-brushing",
      reason: "범주 대신 연속된 기간을 드래그해 고를 때",
    },
    {
      name: "차트 드릴다운",
      slug: "chart-drilldown",
      reason: "다른 차트를 거르지 않고 고른 막대의 하위 집계로 들어갈 때",
    },
    {
      name: "대시보드 레이아웃",
      slug: "dashboard-layout",
      reason: "필터 없이 여러 지표 카드와 차트를 한 화면에 배치할 때",
    },
  ],
  accessibility: [
    "막대는 aria-pressed가 있는 토글 버튼이라 Tab으로 옮기고 Enter·Space로 켜고 끕니다.",
    '지금 보고 있는 범위(성수 매장만 보는 중 · 전체 매출의 35%)를 role="status"로 알려 다른 차트가 바뀐 사실이 낭독되게 합니다.',
    "선택되지 않은 막대는 색만 바꾸지 말고 선택된 막대의 이름을 굵게 해 색 대비가 약해도 구분되게 합니다.",
    "필터를 푸는 전체 보기 버튼을 따로 두고, 아무것도 고르지 않았을 때는 disabled로 둡니다.",
    "요일별 막대에는 화면에서 숨긴 금액을 함께 넣어 막대 없이도 값이 읽히게 합니다.",
  ],
};
