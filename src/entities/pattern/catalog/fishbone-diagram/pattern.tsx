import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const fishboneDiagramPattern: Pattern = {
  slug: "fishbone-diagram",
  name: "Fishbone Diagram",
  nameKo: "피시본 다이어그램",
  aliases: [
    "피시본",
    "이시카와 다이어그램",
    "특성요인도",
    "원인 분석",
    "fishbone",
    "ishikawa diagram",
  ],
  category: "diagram",
  summary: "하나의 문제에 대한 원인을 범주별 가지로 정리",
  description:
    "문제를 생선 머리에 두고 원인 범주를 뼈대로, 세부 원인을 가시로 붙여 정리하는 다이어그램입니다. 주말 픽업 대기 문제에서 사람·방법·설비·재료 범주를 고르면 그 뼈에 원인이 그려지고 아래 목록에 정리됩니다.",
  tags: [...BASE_TAGS, "Root cause analysis"],
  loadGuide: () => import("@/entities/pattern/catalog/fishbone-diagram/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/fishbone-diagram/FishboneDiagramDemo").then(
      (m) => m.FishboneDiagramDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/fishbone-diagram/FishboneDiagramThumbnail").then(
      (m) => m.FishboneDiagramThumbnail,
    ),
  sources: [
    {
      fileName: "FishboneDiagram.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/fishbone-diagram/FishboneDiagram.tsx?raw"),
    },
    {
      fileName: "FishboneDiagramDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/fishbone-diagram/FishboneDiagramDemo.tsx?raw"),
    },
  ],
};
