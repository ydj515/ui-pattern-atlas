import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  whenToUse: [
    "제품 출시, 전시처럼 대표 이미지 하나로 시작하는 소개 페이지의 첫 화면",
    "큰 첫인상에서 자세한 정보로 자연스럽게 넘어가야 할 때",
    "사진 한 부분을 스크롤하며 가까이 보여 주고 싶을 때(잘린 틀 안에서 확대)",
  ],
  whenNotToUse: [
    "목록, 설정처럼 바로 읽고 조작해야 하는 화면",
    "한 페이지에 확대·축소 구간이 여러 번 이어질 때(멀미와 피로)",
    "확대한 이미지 속 글자를 읽어야 할 때",
  ],
  alternatives: [
    {
      name: "줌 전환",
      slug: "zoom-transition",
      reason: "스크롤이 아니라 누른 요소에서 화면이 커져 열릴 때",
    },
    {
      name: "켄 번스 효과",
      slug: "ken-burns",
      reason: "스크롤과 상관없이 사진을 천천히 확대해 분위기를 낼 때",
    },
  ],
  accessibility: [
    "동작 줄이기에서는 확대·축소 없이 처음부터 제자리 크기로 보여 줍니다(WCAG 2.3.3).",
    '포스터는 role="img"와 이름을 주고, 기간과 장소 같은 정보는 이미지 밖의 글로 씁니다.',
    "스크롤 영역은 tabIndex와 이름이 있어 키보드 화살표와 Page Down으로 내릴 수 있습니다.",
    "스크롤 이벤트마다 계산하지 않고 화면을 그릴 때 한 번만 읽어 저사양 기기에서도 끊기지 않게 합니다.",
  ],
};
