import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const chartMorphPattern: Pattern = {
  slug: "chart-morph",
  name: "Chart Morph",
  nameKo: "차트 모프",
  aliases: ["차트 전환 애니메이션", "선 막대 전환", "chart transition", "morphing chart"],
  category: "motion",
  summary: "차트 모양을 바꿔도 각 값이 제자리에서 새 모양으로 변함",
  description:
    "선 그래프와 막대 그래프를 오갈 때 각 점이 같은 x 위치에서 막대로 자라고 다시 점으로 줄어드는 패턴입니다. 요일별 방문자 수를 두 모양으로 번갈아 보면서도 어떤 값이 어디로 갔는지 놓치지 않습니다.",
  tags: [...BASE_TAGS, "CSS transition", "SVG"],
  loadGuide: () => import("@/entities/pattern/catalog/chart-morph/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/chart-morph/ChartMorphDemo").then((m) => m.ChartMorphDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/chart-morph/ChartMorphThumbnail").then(
      (m) => m.ChartMorphThumbnail,
    ),
  sources: [
    {
      fileName: "ChartMorph.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/chart-morph/ChartMorph.tsx?raw"),
    },
    {
      fileName: "ChartMorphDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/chart-morph/ChartMorphDemo.tsx?raw"),
    },
  ],
};
