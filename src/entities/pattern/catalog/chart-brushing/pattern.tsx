import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const chartBrushingPattern: Pattern = {
  slug: "chart-brushing",
  name: "Chart Brushing",
  nameKo: "차트 구간 선택",
  aliases: [
    "브러싱",
    "구간 드래그",
    "범위 선택 차트",
    "차트 필터",
    "brushing",
    "brush selection",
    "linked brushing",
    "chart range selection",
  ],
  category: "data-viz",
  summary: "차트를 드래그해 고른 구간으로 연결된 목록 좁히기",
  description:
    "차트 위를 드래그해 연속된 구간을 고르면 그 구간이 강조되고, 같은 데이터를 보여 주는 목록과 합계가 그 기간으로 좁혀지는 패턴입니다. 그래프 모양을 보며 살펴볼 기간을 바로 고릅니다.",
  tags: [...BASE_TAGS, "Linked views", "Range selection"],
  loadGuide: () => import("@/entities/pattern/catalog/chart-brushing/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/chart-brushing/ChartBrushingDemo").then(
      (m) => m.ChartBrushingDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/chart-brushing/ChartBrushingThumbnail").then(
      (m) => m.ChartBrushingThumbnail,
    ),
  sources: [
    {
      fileName: "ChartBrushing.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/chart-brushing/ChartBrushing.tsx?raw"),
    },
    {
      fileName: "ChartBrushingDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/chart-brushing/ChartBrushingDemo.tsx?raw"),
    },
  ],
};
