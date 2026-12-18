import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const twoTierSidebarPattern: Pattern = {
  slug: "two-tier-sidebar",
  name: "Two-tier Sidebar",
  nameKo: "2단 사이드바",
  aliases: [
    "이중 사이드바",
    "아이콘 사이드바",
    "2depth 메뉴",
    "two-tier sidebar",
    "dual sidebar",
    "nested sidebar",
  ],
  category: "navigation",
  summary: "아이콘 열에서 영역을 고르면 옆 열의 하위 메뉴가 바뀌는 사이드바",
  description:
    "왼쪽 좁은 열에 주문·상품·고객 같은 최상위 영역을 아이콘과 짧은 이름으로 두고, 고른 영역의 페이지 목록을 둘째 열에 보여 주는 사이드바입니다. 영역을 바꾸면 그 영역의 첫 페이지가 열리고 둘째 열 메뉴가 통째로 바뀝니다.",
  tags: [...BASE_TAGS, "aria-current"],
  loadGuide: () => import("@/entities/pattern/catalog/two-tier-sidebar/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/two-tier-sidebar/TwoTierSidebarDemo").then(
      (m) => m.TwoTierSidebarDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/two-tier-sidebar/TwoTierSidebarThumbnail").then(
      (m) => m.TwoTierSidebarThumbnail,
    ),
  sources: [
    {
      fileName: "TwoTierSidebar.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/two-tier-sidebar/TwoTierSidebar.tsx?raw"),
    },
    {
      fileName: "TwoTierSidebarDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/two-tier-sidebar/TwoTierSidebarDemo.tsx?raw"),
    },
  ],
};
