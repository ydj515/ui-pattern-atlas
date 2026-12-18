import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const crosstabPattern: Pattern = {
  slug: "crosstab",
  name: "Crosstab",
  nameKo: "교차표",
  aliases: [
    "피벗 테이블",
    "교차 집계표",
    "크로스탭",
    "pivot table",
    "crosstab",
    "contingency table",
  ],
  category: "list-table",
  summary: "두 기준이 만나는 칸마다 집계값을 놓고 행과 열 합계로 비교",
  description:
    "지점을 행, 분기를 열에 두고 만나는 칸마다 매출을, 오른쪽과 아래에 합계를 놓는 표입니다. 칸에 포인터를 올리거나 방향키로 옮기면 그 행과 열이 함께 칠해지고, 그 칸이 지점 연간과 분기 전체에서 차지하는 비율을 알려 줍니다. 표시 기준을 바꾸면 금액 대신 지점 합계 대비나 분기 합계 대비 비율로 다시 읽습니다.",
  tags: [...BASE_TAGS, "table", "Pivot table"],
  loadGuide: () => import("@/entities/pattern/catalog/crosstab/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/crosstab/CrosstabDemo").then((m) => m.CrosstabDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/crosstab/CrosstabThumbnail").then(
      (m) => m.CrosstabThumbnail,
    ),
  sources: [
    {
      fileName: "Crosstab.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/crosstab/Crosstab.tsx?raw"),
    },
    {
      fileName: "CrosstabDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/crosstab/CrosstabDemo.tsx?raw"),
    },
  ],
};
