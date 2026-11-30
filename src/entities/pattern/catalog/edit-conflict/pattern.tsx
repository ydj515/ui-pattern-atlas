import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const editConflictPattern: Pattern = {
  slug: "edit-conflict",
  name: "Edit Conflict Resolution",
  nameKo: "동시 편집 충돌 해결",
  aliases: [
    "편집 충돌",
    "저장 충돌",
    "동시 수정",
    "버전 충돌",
    "edit conflict",
    "merge conflict",
    "concurrent editing",
  ],
  category: "risky-actions",
  summary: "다른 사람이 먼저 저장했을 때 겹친 칸만 골라 합치기",
  description:
    "동시 편집 충돌 해결은 내가 수정하는 사이 다른 사람이 같은 항목을 저장했을 때 내 입력을 버리지 않고 합치는 화면입니다. 한쪽만 바꾼 칸은 자동으로 합치고, 둘 다 다르게 바꾼 칸만 두 값을 나란히 보여 주며 어느 쪽을 남길지 고르게 합니다.",
  tags: [...BASE_TAGS, "Collaboration", "Data safety"],
  loadGuide: () => import("@/entities/pattern/catalog/edit-conflict/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/edit-conflict/EditConflictDemo").then(
      (m) => m.EditConflictDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/edit-conflict/EditConflictThumbnail").then(
      (m) => m.EditConflictThumbnail,
    ),
  sources: [
    {
      fileName: "EditConflict.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/edit-conflict/EditConflict.tsx?raw"),
    },
    {
      fileName: "EditConflictDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/edit-conflict/EditConflictDemo.tsx?raw"),
    },
  ],
};
