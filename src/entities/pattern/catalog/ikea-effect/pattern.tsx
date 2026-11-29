import { type Pattern } from "@/entities/pattern/model/pattern";

export const ikeaEffectPattern: Pattern = {
  slug: "ikea-effect",

  kind: "concept",
  name: "IKEA Effect",
  nameKo: "이케아 효과",
  aliases: ["직접 만들기 효과", "커스터마이징 애착", "피그마", "Figma", "ikea effect"],
  category: "habit-motivation",
  example: {
    service: "피그마",
    title: "직접 색과 구성을 맞춰 만든 디자인 카드",
  },
  summary: "직접 손대어 만든 결과물에 더 큰 애착을 느낀다",
  description:
    "완성된 것을 그대로 받기보다 사용자가 직접 색·배치·구성을 골라 완성한 결과물을 더 가치 있게 여기고 오래 쓰는 경향입니다. 작은 참여 단계를 두되 과정이 버겁지 않게 설계해야 합니다.",
  tags: ["습관과 동기", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/ikea-effect/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/ikea-effect/IkeaEffectDemo").then((m) => m.IkeaEffectDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/ikea-effect/IkeaEffectThumbnail").then(
      (m) => m.IkeaEffectThumbnail,
    ),
  loadDemoSource: () => import("@/entities/pattern/catalog/ikea-effect/IkeaEffectDemo.tsx?raw"),
};
