import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const navigationRailPattern: Pattern = {
  slug: "navigation-rail",

  name: "Navigation Rail",
  nameKo: "네비게이션 레일",
  aliases: [
    "아이콘 레일",
    "세로 탭 바",
    "슬림 사이드바",
    "icon rail",
    "vertical nav rail",
    "태블릿 왼쪽 얇은 세로 메뉴",
  ],
  category: "navigation",
  summary: "태블릿·중간 화면 왼쪽에 얇게 고정해 주요 목적지를 전환하는 세로 아이콘 레일",
  description:
    "모바일의 하단 탭 바와 데스크톱의 넓은 사이드바 사이를 채우는 얇은 세로 탐색 바입니다. 아이콘과 짧은 라벨만으로 3~7개 최상위 목적지를 전환하면서 본문 너비를 넉넉히 남깁니다.",
  tags: [...BASE_TAGS, "Responsive navigation", "Tablet", "aria-current"],
  loadGuide: () => import("@/entities/pattern/catalog/navigation-rail/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/navigation-rail/NavigationRailDemo").then(
      (m) => m.NavigationRailDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/navigation-rail/NavigationRailThumbnail").then(
      (m) => m.NavigationRailThumbnail,
    ),
  sources: [
    {
      fileName: "NavigationRail.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/navigation-rail/NavigationRail.tsx?raw"),
    },
    {
      fileName: "NavigationRailDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/navigation-rail/NavigationRailDemo.tsx?raw"),
    },
  ],
};
