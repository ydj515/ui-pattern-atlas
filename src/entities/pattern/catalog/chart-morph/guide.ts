import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "같은 데이터를 추세(선)와 크기(막대)로 번갈아 볼 때",
    "값이 5~12개 정도라 하나씩 눈으로 따라갈 수 있을 때",
    "바꾼 뒤에도 같은 값을 계속 보고 있다는 걸 알려야 할 때",
  ],
  whenNotToUse: [
    "점이 수십 개 넘게 많아 움직임을 따라갈 수 없을 때",
    "두 모양의 축이나 데이터가 서로 다를 때",
    "한 가지 모양으로 충분히 읽히는 데이터",
  ],
  alternatives: [
    { name: "선 그래프", slug: "line-chart", reason: "추세만 보면 될 때" },
    { name: "세로 막대 그래프", slug: "column-chart", reason: "크기 비교만 하면 될 때" },
  ],
  accessibility: [
    "모양 선택은 라디오 버튼이라 화살표 키로 바꿉니다.",
    "그래프는 하나의 이미지이고 이름에 모든 요일의 값을 담습니다.",
    "값은 모양과 관계없이 숫자로 함께 보입니다.",
    "동작 줄이기에서는 움직임 없이 바로 모양을 바꿉니다.",
  ],
};
