import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "기능, 요금제, 사례처럼 비슷한 무게의 항목 3~5개를 차례로 소개할 때",
    "앞 항목을 지나도 가장자리가 남아 지금 몇 번째인지 느끼게 하고 싶을 때",
    "랜딩 페이지에서 한 화면에 한 가지 메시지만 보여 줄 때",
  ],
  whenNotToUse: [
    "항목을 나란히 놓고 비교해야 할 때(덮인 카드는 다시 보기 어려움)",
    "카드 높이가 내용마다 크게 다를 때",
    "항목이 많아 쌓인 가장자리가 화면을 차지할 때",
  ],
  alternatives: [
    { name: "캐러셀", slug: "carousel", reason: "세로 스크롤을 늘리지 않고 옆으로 넘겨 볼 때" },
    {
      name: "스크롤 등장",
      slug: "scroll-reveal",
      reason: "카드를 겹치지 않고 보일 때 한 번씩 나타낼 때",
    },
  ],
  accessibility: [
    "카드는 목록(ul, li)이라 화면 낭독기에서 개수와 순서가 함께 읽힙니다.",
    "덮인 카드를 숨기지 않으므로 낭독 순서와 Tab 순서가 그대로 유지됩니다.",
    "동작 줄이기에서는 고정과 크기 변화를 끄고 보통 목록으로 보여 줍니다.",
    "스크롤 영역은 tabIndex와 이름이 있어 키보드로 내릴 수 있습니다.",
  ],
};
