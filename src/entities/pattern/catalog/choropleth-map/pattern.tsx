import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const choroplethMapPattern: Pattern = {
  slug: "choropleth-map",
  name: "Choropleth Map",
  nameKo: "단계 구분도",
  aliases: [
    "지역별 색칠 지도",
    "단계구분도",
    "타일 지도",
    "지도 히트맵",
    "choropleth map",
    "tile map",
  ],
  category: "data-viz",
  summary: "지역마다 값을 몇 단계 색으로 칠해 비교하기",
  description:
    "단계 구분도는 지역을 값에 따라 몇 단계의 색으로 칠해 어디가 높고 낮은지 보여 줍니다. 면적이 큰 지역이 더 중요해 보이지 않도록 같은 크기의 타일로 그리고, 범례 단계를 누르면 그 구간의 지역만 남겨 비교할 수 있게 합니다.",
  tags: [...BASE_TAGS, "Maps", "Regional data"],
  loadGuide: () => import("@/entities/pattern/catalog/choropleth-map/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/choropleth-map/ChoroplethMapDemo").then(
      (m) => m.ChoroplethMapDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/choropleth-map/ChoroplethMapThumbnail").then(
      (m) => m.ChoroplethMapThumbnail,
    ),
  sources: [
    {
      fileName: "ChoroplethMap.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/choropleth-map/ChoroplethMap.tsx?raw"),
    },
    {
      fileName: "ChoroplethMapDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/choropleth-map/ChoroplethMapDemo.tsx?raw"),
    },
  ],
};
