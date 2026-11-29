import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const marqueeSelectionPattern: Pattern = {
  slug: "marquee-selection",
  name: "Marquee Selection",
  nameKo: "영역 드래그 선택",
  aliases: [
    "드래그 선택",
    "사각형 선택",
    "올가미 선택",
    "rubber band selection",
    "marquee selection",
    "lasso selection",
    "drag select",
  ],
  category: "list-table",
  summary: "빈 곳에서 사각형을 끌어 그 안의 항목을 한 번에 선택",
  description:
    "파일이나 사진이 놓인 빈 곳에서 사각형을 끌면 사각형에 닿은 항목이 모두 선택되는 패턴입니다. 사각형을 키우거나 줄일 때마다 경계를 넘는 항목의 선택과 개수가 바로 바뀝니다.",
  tags: [...BASE_TAGS, "Multi-select", "Pointer drag"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/marquee-selection/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/marquee-selection/MarqueeSelectionDemo").then(
      (m) => m.MarqueeSelectionDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/marquee-selection/MarqueeSelectionThumbnail").then(
      (m) => m.MarqueeSelectionThumbnail,
    ),
  sources: [
    {
      fileName: "MarqueeSelection.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/marquee-selection/MarqueeSelection.tsx?raw"),
    },
    {
      fileName: "MarqueeSelectionDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/marquee-selection/MarqueeSelectionDemo.tsx?raw"),
    },
  ],
};
