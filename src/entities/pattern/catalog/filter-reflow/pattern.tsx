import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const filterReflowPattern: Pattern = {
  slug: "filter-reflow",
  name: "Filter Reflow",
  nameKo: "필터 리플로우",
  aliases: [
    "필터 애니메이션",
    "재배치 애니메이션",
    "FLIP animation",
    "layout animation",
    "shuffle grid",
  ],
  category: "motion",
  summary: "필터를 바꾸면 남은 항목이 새 자리로 미끄러짐",
  description:
    "팝업 목록에서 종류를 고르면 조건에 맞지 않는 카드는 제자리에서 흐려지고, 남은 카드는 격자의 새 칸으로 미끄러져 이동하는 패턴입니다. 무엇이 빠지고 어디로 옮겨졌는지 눈으로 따라갈 수 있고, 남은 개수를 함께 알려 줍니다.",
  tags: [...BASE_TAGS, "FLIP", "Web Animations API"],
  loadGuide: () => import("@/entities/pattern/catalog/filter-reflow/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/filter-reflow/FilterReflowDemo").then(
      (m) => m.FilterReflowDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/filter-reflow/FilterReflowThumbnail").then(
      (m) => m.FilterReflowThumbnail,
    ),
  sources: [
    {
      fileName: "FilterReflow.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/filter-reflow/FilterReflow.tsx?raw"),
    },
    {
      fileName: "FilterReflowDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/filter-reflow/FilterReflowDemo.tsx?raw"),
    },
  ],
};
