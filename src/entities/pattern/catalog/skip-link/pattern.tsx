import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const skipLinkPattern: Pattern = {
  slug: "skip-link",

  name: "Skip Link",
  nameKo: "건너뛰기 링크",
  aliases: [
    "본문 바로가기",
    "스킵 링크",
    "스킵 네비게이션",
    "skip to content",
    "skip navigation",
    "키보드로 메뉴 건너뛰고 본문 이동",
  ],
  category: "navigation",
  summary: "키보드 사용자가 반복되는 상단 메뉴를 건너뛰고 본문으로 바로 이동하는 링크",
  description:
    "페이지의 첫 번째 포커스 요소로 배치해, 평소에는 화면에 보이지 않다가 Tab 키로 초점이 닿으면 나타나 반복되는 헤더와 메뉴를 한 번에 건너뛰게 돕는 접근성 탐색 패턴입니다.",
  tags: [...BASE_TAGS, "WCAG 2.4.1", "Keyboard navigation", "Focus management"],
  loadGuide: () => import("@/entities/pattern/catalog/skip-link/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/skip-link/SkipLinkDemo").then((m) => m.SkipLinkDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/skip-link/SkipLinkThumbnail").then(
      (m) => m.SkipLinkThumbnail,
    ),
  sources: [
    {
      fileName: "SkipLink.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/skip-link/SkipLink.tsx?raw"),
    },
    {
      fileName: "SkipLinkDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/skip-link/SkipLinkDemo.tsx?raw"),
    },
  ],
};
