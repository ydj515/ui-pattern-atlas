import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const waypointReorderPattern: Pattern = {
  slug: "waypoint-reorder",
  name: "Waypoint Reorder",
  nameKo: "경유지 순서 편집",
  aliases: [
    "경유지",
    "여행 일정 순서",
    "동선 편집",
    "waypoint reorder",
    "itinerary reorder",
    "route stops",
  ],
  category: "list-table",
  summary: "일정 목록의 순서를 바꾸면 지도 번호·경로·소요 시간이 함께 바뀜",
  description:
    "여행 일정이나 배송 동선의 경유지 목록을 끌어 순서를 바꾸면, 지도 핀 번호와 경로선, 구간별 소요 시간이 한꺼번에 다시 그려지는 패턴입니다. 선택한 장소는 위치가 바뀌어도 계속 선택된 채로 남습니다.",
  tags: [...BASE_TAGS, "Sortable", "Map"],
  loadGuide: () => import("@/entities/pattern/catalog/waypoint-reorder/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/waypoint-reorder/WaypointReorderDemo").then(
      (m) => m.WaypointReorderDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/waypoint-reorder/WaypointReorderThumbnail").then(
      (m) => m.WaypointReorderThumbnail,
    ),
  sources: [
    {
      fileName: "WaypointReorder.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/waypoint-reorder/WaypointReorder.tsx?raw"),
    },
    {
      fileName: "WaypointReorderDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/waypoint-reorder/WaypointReorderDemo.tsx?raw"),
    },
  ],
};
