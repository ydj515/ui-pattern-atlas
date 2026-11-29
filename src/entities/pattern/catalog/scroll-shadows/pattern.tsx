import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";
export const scrollShadowsPattern: Pattern = {
  slug: "scroll-shadows",
  name: "Scroll Shadows",
  nameKo: "스크롤 그림자",
  aliases: ["overflow shadow", "스크롤 경계"],
  category: "navigation",
  summary: "스크롤할 내용이 남은 가장자리에만 그림자를 표시합니다.",
  description:
    "작은 패널 안에서 어느 방향으로 더 읽을 수 있는지 알릴 때 사용하는 패턴입니다. 스크롤할 내용이 남은 가장자리에만 그림자를 표시합니다.",
  tags: [...BASE_TAGS, "Scroll Shadows"],
  loadGuide: () => import("@/entities/pattern/catalog/scroll-shadows/guide").then((m) => m.guide),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/scroll-shadows/ScrollShadowsThumbnail").then(
      (m) => m.ScrollShadowsThumbnail,
    ),
  loadPreview: () =>
    import("@/entities/pattern/catalog/scroll-shadows/ScrollShadowsDemo").then(
      (m) => m.ScrollShadowsDemo,
    ),
  sources: [
    {
      fileName: "ScrollShadows.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/scroll-shadows/ScrollShadows.tsx?raw"),
    },
    {
      fileName: "ScrollShadowsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/scroll-shadows/ScrollShadowsDemo.tsx?raw"),
    },
  ],
};
