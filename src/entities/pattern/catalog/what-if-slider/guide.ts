import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "가격·주문 수처럼 몇 개의 가정이 결과를 정하고, 값을 바꿔 보며 감을 잡아야 할 때",
    "결과를 지금 기준과 나란히 봐야 바꾼 가정이 얼마나 큰 차이를 내는지 읽힐 때",
    "계산이 가벼워 슬라이더를 움직이는 동안 바로 다시 그릴 수 있을 때",
  ],
  whenNotToUse: [
    "정확한 값을 입력해야 하는 견적·계약처럼 숫자 한 자리가 중요한 때(숫자 입력 사용)",
    "가정이 열 개가 넘거나 서로 얽혀 있어 슬라이더 몇 개로 설명되지 않을 때",
    "계산에 서버 왕복이 필요해 움직일 때마다 결과가 늦게 따라올 때",
  ],
  alternatives: [
    {
      name: "숫자 입력",
      slug: "number-stepper",
      reason: "가정 값을 정해진 숫자로 정확히 넣어야 할 때",
    },
    {
      name: "슬라이더",
      slug: "slider",
      reason: "결과 비교 없이 값 하나만 범위 안에서 고를 때",
    },
    {
      name: "KPI 카드",
      slug: "kpi-card",
      reason: "가정을 바꾸지 않고 확정된 지표와 증감만 보여 줄 때",
    },
  ],
  accessibility: [
    "가정마다 label이 연결된 기본 range 입력을 써 방향키·Page Up/Down·Home/End로 값을 바꿉니다.",
    "aria-valuetext로 '7,500원'처럼 단위가 붙은 값을 읽게 합니다.",
    '결과는 막대 길이만이 아니라 "지금보다 360만 원 많음(+14%)"처럼 글로 적고 role="status"로 알립니다.',
    "기준 위치를 슬라이더 위에 눈금으로 표시하고, 모든 가정을 처음 값으로 돌리는 되돌리기 버튼을 둡니다.",
  ],
};
