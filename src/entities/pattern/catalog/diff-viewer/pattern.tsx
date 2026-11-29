import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const diffViewerPattern: Pattern = {
  slug: "diff-viewer",

  name: "Diff Viewer",
  nameKo: "변경 비교 뷰",
  aliases: [
    "디프 뷰어",
    "수정 내역 비교",
    "코드 비교",
    "text diff",
    "code diff",
    "변경 전후 줄 비교",
  ],
  category: "list-table",
  summary: "이전 내용과 바뀐 내용을 삭제(-)·추가(+) 줄 단위로 대조해 보여 주는 뷰",
  description:
    "문서나 코드의 수정 전후를 줄 단위로 비교해 삭제된 줄과 추가된 줄을 기호와 배경색으로 구분해 보여 주는 패턴입니다. 바뀐 줄만 모아 보거나 맥락 줄과 함께 확인할 수 있습니다.",
  tags: [...BASE_TAGS, "Diff", "Code review", "Comparison"],
  loadGuide: () => import("@/entities/pattern/catalog/diff-viewer/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/diff-viewer/DiffViewerDemo").then((m) => m.DiffViewerDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/diff-viewer/DiffViewerThumbnail").then(
      (m) => m.DiffViewerThumbnail,
    ),
  sources: [
    {
      fileName: "DiffViewer.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/diff-viewer/DiffViewer.tsx?raw"),
    },
    {
      fileName: "DiffViewerDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/diff-viewer/DiffViewerDemo.tsx?raw"),
    },
  ],
};
