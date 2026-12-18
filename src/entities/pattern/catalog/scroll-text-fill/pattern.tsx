import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const scrollTextFillPattern: Pattern = {
  slug: "scroll-text-fill",
  name: "Scroll-linked Text Fill",
  nameKo: "스크롤 글자 채우기",
  aliases: [
    "글자 채우기",
    "텍스트 채우기",
    "스크롤 텍스트",
    "text fill on scroll",
    "scroll text reveal",
  ],
  category: "text-motion",
  summary: "읽는 위치까지 글자색이 차오르기",
  description:
    "문단을 화면에 고정해 두고 스크롤하는 만큼 첫 단어부터 글자색이 차오르는 패턴입니다. 예시에서는 동네 빵집 소개 문장이 단어마다 흐린 회색에서 밝은 색으로 채워지고, 다 채워지면 영업시간이 이어집니다.",
  tags: [...BASE_TAGS, "Scroll events", "Reduced motion"],
  loadGuide: () => import("@/entities/pattern/catalog/scroll-text-fill/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/scroll-text-fill/ScrollTextFillDemo").then(
      (m) => m.ScrollTextFillDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/scroll-text-fill/ScrollTextFillThumbnail").then(
      (m) => m.ScrollTextFillThumbnail,
    ),
  sources: [
    {
      fileName: "ScrollTextFill.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/scroll-text-fill/ScrollTextFill.tsx?raw"),
    },
    {
      fileName: "ScrollTextFillDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/scroll-text-fill/ScrollTextFillDemo.tsx?raw"),
    },
  ],
};
