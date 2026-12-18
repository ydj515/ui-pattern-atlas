import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const inCellDataBarsPattern: Pattern = {
  slug: "in-cell-data-bars",
  name: "In-cell Data Bars",
  nameKo: "셀 속 데이터 막대",
  aliases: ["데이터 막대", "셀 막대", "막대 표", "조건부 서식", "data bars", "in-cell bar chart"],
  category: "list-table",
  summary: "숫자는 그대로 두고 셀 안의 막대로 열 안의 크기를 한눈에 비교",
  description:
    "연간 매출 칸마다 그 열에서 가장 큰 값에 맞춘 막대를 숫자 뒤에 깔고, 전년 대비 열은 가운데 선에서 늘면 오른쪽, 줄면 왼쪽으로 막대를 그리는 표입니다. 머리글을 눌러 정렬하면 막대도 행과 함께 옮겨져 순서가 바뀌어도 크기 비교가 그대로 맞습니다.",
  tags: [...BASE_TAGS, "table", "aria-sort"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/in-cell-data-bars/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/in-cell-data-bars/DataBarTableDemo").then(
      (m) => m.DataBarTableDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/in-cell-data-bars/DataBarTableThumbnail").then(
      (m) => m.DataBarTableThumbnail,
    ),
  sources: [
    {
      fileName: "DataBarTable.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/in-cell-data-bars/DataBarTable.tsx?raw"),
    },
    {
      fileName: "DataBarTableDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/in-cell-data-bars/DataBarTableDemo.tsx?raw"),
    },
  ],
};
