import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const searchThisAreaPattern: Pattern = {
  slug: "search-this-area",
  name: "Search This Area",
  nameKo: "이 지역 다시 검색",
  aliases: [
    "이 지역 검색",
    "현 지도에서 검색",
    "지도 검색",
    "search this area",
    "redo search in map",
    "search as I move the map",
  ],
  category: "search-discovery",
  summary: "지도를 옮겨도 결과는 유지하고 버튼을 눌러 새 영역으로 교체",
  description:
    "지도로 검색 결과를 보는 화면에서 지도를 움직이는 동안에는 기존 결과를 그대로 두고, ‘이 지역 검색’ 버튼을 누른 순간 새 영역의 핀·목록·결과 수를 한꺼번에 바꾸는 패턴입니다. 둘러보는 중에 결과가 계속 바뀌어 보던 것을 잃지 않게 합니다.",
  tags: [...BASE_TAGS, "Map", "Search results"],
  loadGuide: () => import("@/entities/pattern/catalog/search-this-area/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/search-this-area/SearchThisAreaDemo").then(
      (m) => m.SearchThisAreaDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/search-this-area/SearchThisAreaThumbnail").then(
      (m) => m.SearchThisAreaThumbnail,
    ),
  sources: [
    {
      fileName: "SearchThisArea.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/search-this-area/SearchThisArea.tsx?raw"),
    },
    {
      fileName: "SearchThisAreaDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/search-this-area/SearchThisAreaDemo.tsx?raw"),
    },
  ],
};
