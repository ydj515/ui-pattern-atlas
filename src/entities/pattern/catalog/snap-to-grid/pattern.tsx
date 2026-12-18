import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const snapToGridPattern: Pattern = {
  slug: "snap-to-grid",
  name: "Snap to Grid",
  nameKo: "격자 맞춤",
  aliases: ["스냅", "격자 정렬", "위젯 배치", "그리드 스냅", "snap to grid", "grid snapping"],
  category: "gesture",
  summary: "끌어 놓은 위젯을 가장 가까운 격자 칸에 맞추기",
  description:
    "홈 화면의 위젯을 끌면 놓일 칸이 미리 표시되고, 손을 떼면 위젯이 그 칸에 딱 맞춰 들어가는 패턴입니다. 다른 위젯이 있는 칸에는 놓이지 않으며, Enter와 방향키로도 같은 칸으로 옮길 수 있습니다.",
  tags: [...BASE_TAGS, "Pointer Events", "WCAG 2.5.7"],
  loadGuide: () => import("@/entities/pattern/catalog/snap-to-grid/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/snap-to-grid/SnapGridDemo").then((m) => m.SnapGridDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/snap-to-grid/SnapGridThumbnail").then(
      (m) => m.SnapGridThumbnail,
    ),
  sources: [
    {
      fileName: "SnapGrid.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/snap-to-grid/SnapGrid.tsx?raw"),
    },
    {
      fileName: "SnapGridDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/snap-to-grid/SnapGridDemo.tsx?raw"),
    },
  ],
};
