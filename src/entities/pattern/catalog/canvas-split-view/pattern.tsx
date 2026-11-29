import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const canvasSplitViewPattern: Pattern = {
  slug: "canvas-split-view",

  name: "Canvas Split View",
  nameKo: "캔버스 분할 뷰",
  aliases: [
    "아티팩트 뷰",
    "AI 캔버스",
    "문서 분할 편집",
    "artifact view",
    "AI canvas",
    "대화하면서 옆에서 문서 함께 편집",
  ],
  category: "ai",
  summary: "AI 대화와 생성된 문서·코드를 나란히 두고 함께 편집하는 분할 화면",
  description:
    "왼쪽에는 대화 맥락을 유지하고 오른쪽에는 생성된 문서나 코드를 별도 작업 영역(캔버스)으로 띄워, 채팅으로 수정 요청을 보내면서 동시에 직접 편집할 수 있게 하는 패턴입니다.",
  tags: [...BASE_TAGS, "Canvas", "Artifact", "Split view"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/canvas-split-view/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/canvas-split-view/CanvasSplitViewDemo").then(
      (m) => m.CanvasSplitViewDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/canvas-split-view/CanvasSplitViewThumbnail").then(
      (m) => m.CanvasSplitViewThumbnail,
    ),
  sources: [
    {
      fileName: "CanvasSplitView.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/canvas-split-view/CanvasSplitView.tsx?raw"),
    },
    {
      fileName: "CanvasSplitViewDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/canvas-split-view/CanvasSplitViewDemo.tsx?raw"),
    },
  ],
};
