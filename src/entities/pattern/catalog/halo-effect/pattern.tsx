import { type Pattern } from "@/entities/pattern/model/pattern";

export const haloEffectPattern: Pattern = {
  slug: "halo-effect",

  kind: "concept",
  name: "Halo Effect",
  nameKo: "후광 효과",
  aliases: [
    "첫인상 편향",
    "대표 인상 편향",
    "후광 편향",
    "쿠팡",
    "Coupang",
    "halo bias",
    "first impression bias",
  ],
  category: "cognitive-bias",
  example: {
    service: "쿠팡",
    title: "높은 별점 옆에 도착일과 반품 조건 함께 표기",
  },
  summary: "한 가지 두드러진 장점이 전체 품질까지 높게 평가하게 만드는 편향",
  description:
    "높은 별점이나 세련된 외형처럼 한 가지 눈에 띄는 긍정적 특성이 다른 세부 속성(배송 기간, 비용, 안정성)에 대한 판단까지 낙관적으로 물들이는 인지 편향입니다. 중요한 선택에서는 핵심 지표를 균형 있게 나란히 제시해야 합니다.",
  tags: ["인지 편향", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/halo-effect/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/halo-effect/HaloEffectDemo").then((m) => m.HaloEffectDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/halo-effect/HaloEffectThumbnail").then(
      (m) => m.HaloEffectThumbnail,
    ),
  loadDemoSource: () => import("@/entities/pattern/catalog/halo-effect/HaloEffectDemo.tsx?raw"),
};
