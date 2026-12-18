import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const dragToGroupPattern: Pattern = {
  slug: "drag-to-group",
  name: "Group by Drag and Drop",
  nameKo: "끌어서 묶기",
  aliases: [
    "폴더 만들기",
    "앱 묶기",
    "그룹 만들기",
    "끌어서 합치기",
    "drag to group",
    "create folder by dragging",
  ],
  category: "gesture",
  summary: "항목을 다른 항목 위에 놓아 둘을 담은 그룹 만들기",
  description:
    "앱을 끌어 다른 앱 위에 놓으면 두 앱을 담은 새 그룹이 생기고, 다른 앱을 그 그룹에 더 넣을 수 있는 패턴입니다. 그룹을 열어 담긴 앱을 보고 이름을 붙일 수 있으며, Enter와 방향키로도 같은 그룹을 만듭니다.",
  tags: [...BASE_TAGS, "Pointer Events", "WCAG 2.5.7"],
  loadGuide: () => import("@/entities/pattern/catalog/drag-to-group/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/drag-to-group/DragToGroupDemo").then(
      (m) => m.DragToGroupDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/drag-to-group/DragToGroupThumbnail").then(
      (m) => m.DragToGroupThumbnail,
    ),
  sources: [
    {
      fileName: "DragToGroup.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/drag-to-group/DragToGroup.tsx?raw"),
    },
    {
      fileName: "DragToGroupDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/drag-to-group/DragToGroupDemo.tsx?raw"),
    },
  ],
};
