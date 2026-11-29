import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const minimapPattern: Pattern = {
  slug: "minimap",
  name: "Minimap",
  nameKo: "캔버스 미니맵",
  aliases: ["미니맵", "축소 지도", "전체 보기 지도", "minimap", "overview map", "navigator panel"],
  category: "navigation",
  summary: "넓은 캔버스의 전체 모습과 지금 보는 영역을 구석에 표시",
  description:
    "화면보다 넓은 다이어그램·지도·문서의 전체 모습을 구석에 작게 보여 주고, 지금 보이는 영역을 사각형으로 표시하는 패턴입니다. 사각형을 끌면 본문이 움직이고, 본문을 확대하면 사각형이 작아집니다.",
  tags: [...BASE_TAGS, "Canvas", "Viewport"],
  loadGuide: () => import("@/entities/pattern/catalog/minimap/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/minimap/MinimapDemo").then((m) => m.MinimapDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/minimap/MinimapThumbnail").then((m) => m.MinimapThumbnail),
  sources: [
    {
      fileName: "Minimap.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/minimap/Minimap.tsx?raw"),
    },
    {
      fileName: "MinimapDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/minimap/MinimapDemo.tsx?raw"),
    },
  ],
};
