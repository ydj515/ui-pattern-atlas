import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const chartDrilldownPattern: Pattern = {
  slug: "chart-drilldown",
  name: "Chart Drilldown",
  nameKo: "차트 드릴다운",
  aliases: [
    "드릴다운",
    "하위 집계",
    "차트 탐색",
    "단계별 차트",
    "drill down",
    "drill-down chart",
    "hierarchical bar chart",
  ],
  category: "data-viz",
  summary: "막대를 눌러 한 단계 아래 집계로 들어가고 경로로 되돌아오기",
  description:
    "매장별 매출에서 성수를 누르면 성수의 메뉴 분류별 매출이, 커피를 누르면 메뉴별 매출이 같은 자리에 그려지는 패턴입니다. 위쪽 경로에 지나온 단계가 쌓여 전체 매장이나 성수를 눌러 위로 돌아갑니다. 더 나눌 것이 없는 막대는 누를 수 없게 둡니다.",
  tags: [...BASE_TAGS, "Breadcrumb", "Hierarchy"],
  loadGuide: () => import("@/entities/pattern/catalog/chart-drilldown/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/chart-drilldown/ChartDrilldownDemo").then(
      (m) => m.ChartDrilldownDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/chart-drilldown/ChartDrilldownThumbnail").then(
      (m) => m.ChartDrilldownThumbnail,
    ),
  sources: [
    {
      fileName: "ChartDrilldown.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/chart-drilldown/ChartDrilldown.tsx?raw"),
    },
    {
      fileName: "ChartDrilldownDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/chart-drilldown/ChartDrilldownDemo.tsx?raw"),
    },
  ],
};
