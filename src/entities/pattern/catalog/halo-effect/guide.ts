import type { PatternGuide } from "@/entities/pattern/model/pattern";

/** Detail-page guidance, loaded only when the entry's page opens. */
export const guide: PatternGuide = {
  origin:
    "1920년 심리학자 에드워드 손다이크(Edward Thorndike)가 한 영역의 높은 평가가 무관한 다른 특성 평가까지 끌어올리는 현상을 ‘후광(halo)’에 빗대어 이름 붙였어요.",
  example: {
    commentary:
      "상품 카드에서 ★ 4.9 같은 대표 평점만 크게 띄우지 않고 도착 예정일과 반품 조건을 같은 영역에 함께 배치해 단일 강점에 가려질 수 있는 조건을 바로 비교하게 해요.",
    sourceLabel: "쿠팡 공식 사이트",
    sourceUrl: "https://www.coupang.com",
  },
  whenToUse: [
    "상품·서비스 비교 화면에서 브랜드나 별점 하나의 인상에 휩쓸리지 않도록 핵심 조건을 함께 표기할 때",
    "첫인상(시각적 완성도, 깔끔한 타이포)이 제품 전반의 신뢰도에 미치는 영향을 설계에 반영할 때",
    "리뷰 요약에서 총점뿐 아니라 세부 항목별 평가를 나란히 보여 줄 때",
  ],
  whenNotToUse: ["화려한 이미지나 단일 수상 배지로 수수료·배송 지연 같은 중요 제약을 감추려 할 때"],
  alternatives: [
    {
      name: "심미적 사용성 효과",
      slug: "aesthetic-usability-effect",
      reason: "시각적 완성도가 사용성 인식에 주는 영향을 다룰 때",
    },
    {
      name: "사회적 증거",
      slug: "social-proof",
      reason: "타인의 평점·후기가 선택에 미치는 영향을 다룰 때",
    },
  ],
  accessibility: [
    "별점·배지 같은 단일 요약 지표 옆에 배송 기간이나 비용 같은 제약 사항도 동일한 읽기 순서로 배치합니다.",
    "아이콘 별점은 텍스트 수치(4.9점)와 함께 표기해 스크린 리더가 정확히 읽게 합니다.",
  ],
};
