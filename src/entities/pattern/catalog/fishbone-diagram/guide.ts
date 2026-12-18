import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  origin:
    "일본 품질 관리 학자 이시카와 가오루(石川馨)가 고안해 이시카와 다이어그램이라고도 부르며, 문제를 머리에 두고 원인을 가시처럼 붙인 모양이 생선 뼈를 닮아 피시본이라는 이름이 붙었어요.",
  whenToUse: [
    "대기 시간 증가나 불량률처럼 하나의 문제를 두고 원인을 빠짐없이 찾아야 할 때",
    "회고나 장애 분석에서 원인을 사람·방법·설비·재료 같은 범주로 나눠 정리할 때",
    "원인이 한 부서가 아니라 여러 영역에 걸쳐 있다는 것을 보여 줘야 할 때",
  ],
  whenNotToUse: [
    "원인과 결과가 시간 순서로 이어진 사건을 설명할 때(타임라인 사용)",
    "원인마다 영향의 크기를 숫자로 비교해야 할 때(막대나 파레토 차트가 낫습니다)",
    "범주 없이 원인이 두세 개뿐일 때(목록으로 충분합니다)",
  ],
  alternatives: [
    { name: "마인드맵", slug: "mind-map", reason: "문제가 아니라 주제에서 생각을 넓혀 갈 때" },
    { name: "트리 뷰", slug: "tree-view", reason: "범주와 원인을 접고 펼치는 계층 목록으로 볼 때" },
    {
      name: "타임라인",
      slug: "timeline",
      reason: "문제가 생기기까지의 사건을 시간 순서로 정리할 때",
    },
  ],
  accessibility: [
    "뼈대와 가시는 aria-hidden으로 두고, 문제는 실제 글자로, 원인은 선택한 범주의 목록으로 제공합니다.",
    '범주는 role="tab", 원인 목록은 role="tabpanel"로 묶어 방향키와 Home·End로 범주를 오가게 합니다.',
    "선택한 범주는 색과 함께 굵은 선과 채운 버튼으로 표시해 색 구분이 어려워도 알아볼 수 있게 합니다.",
    "그림에는 원인을 몇 개만 그리더라도 목록에는 모든 원인을 빠짐없이 담습니다.",
  ],
};
