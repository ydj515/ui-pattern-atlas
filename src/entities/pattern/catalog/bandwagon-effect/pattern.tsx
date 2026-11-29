import { type Pattern } from "@/entities/pattern/model/pattern";

export const bandwagonEffectPattern: Pattern = {
  slug: "bandwagon-effect",

  kind: "concept",
  name: "Bandwagon Effect",
  nameKo: "편승 효과",
  aliases: [
    "대세 추종",
    "인기 편향",
    "군중 심리",
    "무신사",
    "Musinsa",
    "herd mentality",
    "popularity bias",
  ],
  category: "cognitive-bias",
  example: {
    service: "무신사",
    title: "실시간 랭킹에 연령·체형 기준을 함께 보여 주기",
  },
  summary: "많은 사람이 선택했다는 이유만으로 같은 선택을 따르려는 편향",
  description:
    "다수가 고른 옵션이 더 낫다고 믿고 따라가는 인지 편향입니다. 인기 배지를 쓸 때는 어떤 사용자 조건에서 많이 선택되었는지 기준을 함께 알려 주어야 과소비를 막고 신뢰를 높일 수 있습니다.",
  tags: ["인지 편향", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/bandwagon-effect/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/bandwagon-effect/BandwagonEffectDemo").then(
      (m) => m.BandwagonEffectDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/bandwagon-effect/BandwagonEffectThumbnail").then(
      (m) => m.BandwagonEffectThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/bandwagon-effect/BandwagonEffectDemo.tsx?raw"),
};
