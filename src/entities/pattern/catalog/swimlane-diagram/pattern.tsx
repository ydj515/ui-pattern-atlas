import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const swimlaneDiagramPattern: Pattern = {
  slug: "swimlane-diagram",
  name: "Swimlane Diagram",
  nameKo: "스윔레인 다이어그램",
  aliases: [
    "스윔레인",
    "수영 레인 다이어그램",
    "업무 프로세스 맵",
    "인계 흐름",
    "swimlane",
    "cross-functional flowchart",
  ],
  category: "diagram",
  summary: "역할마다 레인을 나누고 담당자 사이에서 일이 넘어가는 흐름을 표시",
  description:
    "역할마다 가로 레인을 나누고 각 단계를 맡은 역할의 레인에 순서대로 놓는 다이어그램입니다. 꽃다발 배송 과정을 다음 버튼으로 한 단계씩 따라가면 고객·꽃집·배송 기사 사이에서 일이 넘어가는 인계 지점이 차례로 강조됩니다.",
  tags: [...BASE_TAGS, "Process map"],
  loadGuide: () => import("@/entities/pattern/catalog/swimlane-diagram/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/swimlane-diagram/SwimlaneDiagramDemo").then(
      (m) => m.SwimlaneDiagramDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/swimlane-diagram/SwimlaneDiagramThumbnail").then(
      (m) => m.SwimlaneDiagramThumbnail,
    ),
  sources: [
    {
      fileName: "SwimlaneDiagram.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/swimlane-diagram/SwimlaneDiagram.tsx?raw"),
    },
    {
      fileName: "SwimlaneDiagramDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/swimlane-diagram/SwimlaneDiagramDemo.tsx?raw"),
    },
  ],
};
