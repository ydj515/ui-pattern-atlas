import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "카드 격자를 필터로 자주 좁혔다 넓혔다 할 때",
    "항목이 20개 안팎이라 움직임을 눈으로 따라갈 수 있을 때",
    "같은 항목이 필터 전후로 남아 있어 자리 이동이 의미 있을 때",
  ],
  whenNotToUse: [
    "결과가 수백 개이거나 서버에서 새로 받아 와 이전 항목과 이어지지 않을 때",
    "표처럼 줄 단위로 빠르게 훑는 목록",
    "필터를 바꿀 때마다 화면 밖까지 길게 스크롤되는 목록",
  ],
  alternatives: [
    { name: "필터 칩", slug: "filter-chip", reason: "움직임 없이 여러 조건을 켜고 끌 때" },
    { name: "순차 등장", slug: "stagger", reason: "새 목록이 처음 나타날 때 차례로 보여 줄 때" },
  ],
  accessibility: [
    "필터는 라디오 버튼이라 화살표 키로 바꿉니다.",
    "남은 개수를 role=status로 알립니다.",
    "사라지는 항목은 aria-hidden 사본이 흐려지는 것이라 다시 읽히거나 포커스되지 않습니다.",
    "동작 줄이기에서는 움직임 없이 바로 격자를 바꿉니다.",
  ],
};
