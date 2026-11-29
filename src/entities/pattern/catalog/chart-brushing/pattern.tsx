import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";
export const chartBrushingPattern: Pattern = {
  slug: "chart-brushing",
  name: "Chart Brushing",
  nameKo: "차트 구간 선택",
  aliases: ["brush selection", "브러시 선택"],
  category: "data-viz",
  summary: "차트에서 연속 구간을 드래그해 강조하고 같은 기간의 거래 목록을 표시합니다.",
  description:
    "데이터 분포를 보면서 세부 기록의 범위를 좁힐 때 사용하는 패턴입니다. 차트에서 연속 구간을 드래그해 강조하고 같은 기간의 거래 목록을 표시합니다.",
  tags: [...BASE_TAGS, "Chart Brushing"],
  loadGuide: () => import("@/entities/pattern/catalog/chart-brushing/guide").then((m) => m.guide),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/chart-brushing/ChartBrushingThumbnail").then(
      (m) => m.ChartBrushingThumbnail,
    ),
  loadPreview: () =>
    import("@/entities/pattern/catalog/chart-brushing/ChartBrushingDemo").then(
      (m) => m.ChartBrushingDemo,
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
