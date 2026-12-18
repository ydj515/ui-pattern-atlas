import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "제품 조립, 접히는 구조처럼 과정을 순서대로 보여 줘야 할 때",
    "사용자가 원하는 장면에서 멈춰 자세히 보게 하고 싶을 때",
    "제품 출시 페이지에서 한 장면을 스크롤로 이끌어 갈 때",
  ],
  whenNotToUse: [
    "소리나 대사가 중요한 영상(스크롤로는 소리를 따라갈 수 없음)",
    "길이가 길거나 용량이 큰 영상(모바일 데이터와 탐색 지연)",
    "스크롤해서 빨리 지나가려는 사람이 많은 화면",
  ],
  alternatives: [
    {
      name: "동영상 컨트롤",
      slug: "video-controls",
      reason: "재생, 멈춤, 탐색을 사용자가 직접 조작할 때",
    },
    {
      name: "캐러셀",
      slug: "carousel",
      reason: "단계별 정지 화면 몇 장을 넘겨 보여 줘도 충분할 때",
    },
  ],
  accessibility: [
    '단계 이름은 aria-live="polite"로 단계가 바뀔 때만 알리고, 시간과 프레임 숫자는 낭독하지 않습니다.',
    "장면 그림은 aria-hidden이며 각 단계는 글로 설명합니다.",
    "동작 줄이기에서는 장면을 이어서 재생하지 않고 단계가 끝난 정지 화면 네 장으로 나눠 보여 줍니다.",
    "실제 영상은 음소거하고, 프레임마다 키프레임을 자주 넣어 인코딩해야 탐색이 끊기지 않습니다.",
  ],
};
