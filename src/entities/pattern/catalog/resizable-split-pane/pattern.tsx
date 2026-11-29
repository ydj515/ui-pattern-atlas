import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const resizableSplitPanePattern: Pattern = {
  slug: "resizable-split-pane",

  name: "Resizable Split Pane",
  nameKo: "크기 조절 패널",
  aliases: [
    "리사이즈 분할 패널",
    "드래그 패널 분할",
    "스플리터",
    "split pane",
    "resizable panels",
    "구분선 끌어서 패널 너비 조절",
  ],
  category: "layout",
  summary: "구분선을 끌거나 방향키로 두 패널의 너비 비율을 직접 조절하는 분할 레이아웃",
  description:
    "나란히 놓인 두 영역 사이에 드래그와 키보드로 움직일 수 있는 구분선(separator)을 두어, 사용자가 작업에 맞게 좌우 폭을 조절할 수 있게 하는 레이아웃 패턴입니다.",
  tags: [...BASE_TAGS, "Separator", "Split pane", "Keyboard resize"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/resizable-split-pane/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/resizable-split-pane/ResizableSplitPaneDemo").then(
      (m) => m.ResizableSplitPaneDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/resizable-split-pane/ResizableSplitPaneThumbnail").then(
      (m) => m.ResizableSplitPaneThumbnail,
    ),
  sources: [
    {
      fileName: "ResizableSplitPane.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/resizable-split-pane/ResizableSplitPane.tsx?raw"),
    },
    {
      fileName: "ResizableSplitPaneDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/resizable-split-pane/ResizableSplitPaneDemo.tsx?raw"),
    },
  ],
};
