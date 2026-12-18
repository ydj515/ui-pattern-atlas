import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const scrollBackgroundColorPattern: Pattern = {
  slug: "scroll-background-color",
  name: "Scroll-linked Background Color",
  nameKo: "스크롤 배경색 전환",
  aliases: [
    "배경색 전환",
    "스크롤 배경",
    "섹션 색 전환",
    "scroll color change",
    "background color transition",
  ],
  category: "motion",
  summary: "섹션을 지날 때마다 배경색이 이어서 바뀌기",
  description:
    "스크롤이 한 섹션에서 다음 섹션으로 넘어가는 동안 배경색이 두 섹션의 색 사이에서 이어서 섞이는 패턴입니다. 예시에서는 카페 계절 메뉴를 내리면 벚꽃 라테의 분홍에서 유자차의 하늘색까지 메뉴마다 배경이 바뀝니다.",
  tags: [...BASE_TAGS, "Scroll events", "Color interpolation"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/scroll-background-color/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/scroll-background-color/ScrollBackgroundColorDemo").then(
      (m) => m.ScrollBackgroundColorDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/scroll-background-color/ScrollBackgroundColorThumbnail").then(
      (m) => m.ScrollBackgroundColorThumbnail,
    ),
  sources: [
    {
      fileName: "ScrollBackgroundColor.tsx",
      role: "Component",
      load: () =>
        import("@/shared/ui/patterns/scroll-background-color/ScrollBackgroundColor.tsx?raw"),
    },
    {
      fileName: "ScrollBackgroundColorDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/scroll-background-color/ScrollBackgroundColorDemo.tsx?raw"),
    },
  ],
};
