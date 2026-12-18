import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const bulkActionsPattern: Pattern = {
  slug: "bulk-actions",

  name: "Bulk Actions",
  nameKo: "일괄 작업",
  aliases: [
    "일괄 작업 부분 실패",
    "실패 항목 재시도",
    "여러 개 선택",
    "선택 항목 삭제",
    "batch actions",
    "multi-select toolbar",
  ],
  category: "list-table",
  summary: "파일을 함께 처리하고 실패한 항목만 재시도",
  description:
    "파일을 선택해 보관하거나 삭제합니다. 보관 중 연결이 끊긴 파일은 이유와 다시 시도 버튼이 남습니다. 되돌리기는 현재 작업에서 실제로 처리된 파일만 복원합니다.",
  tags: [...BASE_TAGS, "toolbar", "checkbox", "aria-live"],
  loadGuide: () => import("@/entities/pattern/catalog/bulk-actions/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/bulk-actions/BulkActionsDemo").then(
      (m) => m.BulkActionsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/bulk-actions/BulkActionsThumbnail").then(
      (m) => m.BulkActionsThumbnail,
    ),
  sources: [
    {
      fileName: "BulkActions.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/bulk-actions/BulkActions.tsx?raw"),
    },
    {
      fileName: "BulkActionsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/bulk-actions/BulkActionsDemo.tsx?raw"),
    },
  ],
};
