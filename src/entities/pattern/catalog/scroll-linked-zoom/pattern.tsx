import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const scrollLinkedZoomPattern: Pattern = {
  slug: "scroll-linked-zoom",
  name: "Scroll-linked Zoom",
  nameKo: "스크롤 연동 확대·축소",
  aliases: ["스크롤 줌", "줌 아웃", "스크롤 확대", "이미지 확대", "scroll zoom", "zoom on scroll"],
  category: "motion",
  summary: "스크롤에 맞춰 요소가 커지거나 작아지기",
  description:
    "화면을 가득 채운 요소가 스크롤하는 만큼 작아지며 제자리로 들어가는 패턴입니다. 예시에서는 사진전 포스터가 줄어들어 자리를 잡은 뒤 기간과 장소가 이어서 올라옵니다. 같은 컴포넌트로 잘린 틀 안의 사진을 스크롤에 맞춰 확대할 수도 있습니다.",
  tags: [...BASE_TAGS, "Scroll events", "requestAnimationFrame"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/scroll-linked-zoom/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/scroll-linked-zoom/ScrollLinkedZoomDemo").then(
      (m) => m.ScrollLinkedZoomDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/scroll-linked-zoom/ScrollLinkedZoomThumbnail").then(
      (m) => m.ScrollLinkedZoomThumbnail,
    ),
  sources: [
    {
      fileName: "ScrollLinkedZoom.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/scroll-linked-zoom/ScrollLinkedZoom.tsx?raw"),
    },
    {
      fileName: "ScrollLinkedZoomDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/scroll-linked-zoom/ScrollLinkedZoomDemo.tsx?raw"),
    },
  ],
};
