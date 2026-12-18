import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const flowchartPattern: Pattern = {
  slug: "flowchart",
  name: "Flowchart",
  nameKo: "플로우 차트",
  aliases: [
    "플로우차트",
    "플로차트",
    "순서도",
    "흐름도",
    "의사결정 흐름",
    "flowchart",
    "decision flow",
    "process flow",
  ],
  category: "diagram",
  summary: "조건에 따라 다음 단계가 갈라지는 흐름을 도형과 화살표로 표현",
  description:
    "조건에 따라 다음 단계가 갈라지는 흐름을 도형과 화살표로 그리는 다이어그램입니다. 환불 요청 흐름의 질문에 예·아니오로 답하면 지나는 길이 차례로 밝아지고, 끝에 닿으면 처리 결과를 알려 줍니다.",
  tags: [...BASE_TAGS, "Decision flow"],
  loadGuide: () => import("@/entities/pattern/catalog/flowchart/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/flowchart/FlowchartDemo").then((m) => m.FlowchartDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/flowchart/FlowchartThumbnail").then(
      (m) => m.FlowchartThumbnail,
    ),
  sources: [
    {
      fileName: "Flowchart.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/flowchart/Flowchart.tsx?raw"),
    },
    {
      fileName: "FlowchartDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/flowchart/FlowchartDemo.tsx?raw"),
    },
  ],
};
