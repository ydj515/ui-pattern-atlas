import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const sankeyDiagramPattern: Pattern = {
  slug: "sankey-diagram",
  name: "Sankey Diagram",
  nameKo: "생키 다이어그램",
  aliases: ["생키 차트", "흐름도", "유입 흐름", "sankey chart", "flow diagram", "alluvial diagram"],
  category: "data-viz",
  summary: "단계 사이를 잇는 띠의 굵기로 흐름의 양 비교",
  description:
    "주문이 자체 앱·배달앱·키오스크로 들어와 픽업·배달·매장 식사를 거쳐 완료나 취소로 끝나는 양을 띠의 굵기로 보여 주는 패턴입니다. 단계를 가리키거나 Tab으로 고르면 그 단계의 띠만 밝아지고 들어오고 나간 건수가 적히며, 띠를 가리키면 그 흐름 하나의 건수가 보입니다. 표로 보기에 모든 흐름을 적습니다.",
  tags: [...BASE_TAGS, "svg", "Flow"],
  loadGuide: () => import("@/entities/pattern/catalog/sankey-diagram/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/sankey-diagram/SankeyDiagramDemo").then(
      (m) => m.SankeyDiagramDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/sankey-diagram/SankeyDiagramThumbnail").then(
      (m) => m.SankeyDiagramThumbnail,
    ),
  sources: [
    {
      fileName: "SankeyDiagram.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/sankey-diagram/SankeyDiagram.tsx?raw"),
    },
    {
      fileName: "SankeyDiagramDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/sankey-diagram/SankeyDiagramDemo.tsx?raw"),
    },
  ],
};
