import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "지점을 권역별로, 주문을 월별로 묶듯 행에 자연스러운 상위 묶음이 있을 때",
    "묶음 합계와 전체 합계를 함께 보면서 묶음 안의 개별 값도 확인해야 할 때",
    "보고서처럼 묶음 단위로 먼저 훑고 필요한 묶음만 펼쳐 볼 때",
  ],
  whenNotToUse: [
    "묶음마다 행이 하나뿐이라 소계가 원래 값과 같아질 때",
    "묶는 기준과 다른 기준을 한 번에 비교해야 할 때(교차표 사용)",
    "평균이나 비율처럼 더하면 뜻이 없는 값만 있을 때(소계 대신 묶음 평균을 따로 표시)",
  ],
  alternatives: [
    { name: "그룹 목록", slug: "grouped-list", reason: "합계 없이 항목을 묶어 보여 주기만 할 때" },
    {
      name: "교차표",
      slug: "crosstab",
      reason: "묶음 기준을 열로 펼쳐 두 기준을 한 번에 비교할 때",
    },
    {
      name: "행 펼치기",
      slug: "expandable-row",
      reason: "묶음이 아니라 한 행의 세부 내용을 펼칠 때",
    },
  ],
  accessibility: [
    '묶음마다 tbody로 나누고 지점 이름과 소계 이름을 th scope="row"로 두어 값마다 어느 행인지 읽힙니다.',
    "소계 행 이름이 곧 접기 버튼입니다. aria-expanded로 펼침 상태를, aria-controls로 접히는 지점 행을 알립니다.",
    '접힌 지점 행은 hidden으로 숨겨 낭독 순서에서도 빠지고, 버튼에 "4곳"처럼 묶음 크기를 함께 둡니다.',
    '소계와 전체 합계는 굵기와 배경만이 아니라 "소계", "전체 합계"라는 글로도 구분합니다.',
  ],
};
