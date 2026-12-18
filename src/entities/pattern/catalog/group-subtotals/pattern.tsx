import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const groupSubtotalsPattern: Pattern = {
  slug: "group-subtotals",
  name: "Group Subtotals",
  nameKo: "묶음 소계",
  aliases: ["소계 행", "그룹별 합계", "부분합", "subtotal", "group subtotals", "grouped rows"],
  category: "list-table",
  summary: "행을 묶음별로 모아 소계 행을 넣고 접어서 묶음끼리 비교",
  description:
    "지점을 강북과 강남 권역으로 묶고, 묶음이 끝나는 자리에 소계 행을, 맨 아래에 전체 합계를 넣는 표입니다. 소계 행을 누르면 그 권역의 지점이 접히고 소계만 남으며, 모두 접기를 누르면 권역끼리만 비교할 수 있습니다.",
  tags: [...BASE_TAGS, "table", "aria-expanded"],
  loadGuide: () => import("@/entities/pattern/catalog/group-subtotals/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/group-subtotals/GroupSubtotalsDemo").then(
      (m) => m.GroupSubtotalsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/group-subtotals/GroupSubtotalsThumbnail").then(
      (m) => m.GroupSubtotalsThumbnail,
    ),
  sources: [
    {
      fileName: "GroupSubtotals.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/group-subtotals/GroupSubtotals.tsx?raw"),
    },
    {
      fileName: "GroupSubtotalsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/group-subtotals/GroupSubtotalsDemo.tsx?raw"),
    },
  ],
};
