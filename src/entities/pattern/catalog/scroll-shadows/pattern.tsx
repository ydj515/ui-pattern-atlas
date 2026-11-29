import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const scrollShadowsPattern: Pattern = {
  slug: "scroll-shadows",
  name: "Scroll Shadows",
  nameKo: "스크롤 그림자",
  aliases: [
    "스크롤 가장자리 그림자",
    "스크롤 힌트",
    "오버플로 그림자",
    "scroll shadows",
    "scroll shadow",
    "overflow shadow",
    "scroll affordance",
  ],
  category: "navigation",
  summary: "더 읽을 내용이 남은 쪽 가장자리에만 그림자 표시",
  description:
    "높이가 정해진 상자 안에서 목록이 스크롤될 때, 가려진 내용이 남은 위·아래 가장자리에만 그림자를 보여 주는 패턴입니다. 처음에는 아래쪽, 중간에는 양쪽, 끝에서는 위쪽에만 남아 더 읽을 방향을 알려 줍니다.",
  tags: [...BASE_TAGS, "Scroll affordance", "Overflow"],
  loadGuide: () => import("@/entities/pattern/catalog/scroll-shadows/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/scroll-shadows/ScrollShadowsDemo").then(
      (m) => m.ScrollShadowsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/scroll-shadows/ScrollShadowsThumbnail").then(
      (m) => m.ScrollShadowsThumbnail,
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
