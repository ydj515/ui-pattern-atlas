import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const ganttChartPattern: Pattern = {
  slug: "gantt-chart",
  name: "Gantt Chart",
  nameKo: "간트 차트",
  aliases: ["간트", "일정표", "프로젝트 일정", "gantt chart", "gantt", "project timeline"],
  category: "data-viz",
  summary: "작업 기간을 막대로 그리고, 한 작업이 늘면 이어진 작업도 함께 밀기",
  description:
    "간트 차트는 작업을 날짜 축 위의 막대로 그려 언제 시작해 언제 끝나는지 한눈에 보여 줍니다. 앞 작업이 끝나야 시작하는 작업은 연결해 두어, 한 막대의 기간을 늘리면 뒤 작업이 함께 밀리고 전체가 언제 끝나는지 바로 알 수 있습니다.",
  tags: [...BASE_TAGS, "Scheduling", "Dependencies"],
  loadGuide: () => import("@/entities/pattern/catalog/gantt-chart/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/gantt-chart/GanttChartDemo").then((m) => m.GanttChartDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/gantt-chart/GanttChartThumbnail").then(
      (m) => m.GanttChartThumbnail,
    ),
  sources: [
    {
      fileName: "GanttChart.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/gantt-chart/GanttChart.tsx?raw"),
    },
    {
      fileName: "GanttChartDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/gantt-chart/GanttChartDemo.tsx?raw"),
    },
  ],
};
