import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const floatingCardsPattern: Pattern = {
  slug: "floating-cards",
  name: "Floating Cards",
  nameKo: "플로팅 카드",
  aliases: ["떠다니는 카드", "플라잉 카드", "floating elements", "flying cards", "ambient motion"],
  category: "motion",
  summary: "제목 주위의 카드가 깊이를 두고 천천히 떠다님",
  description:
    "첫 화면 제목 둘레에 클래스 카드가 제자리 근처에서 천천히 떠다니는 장식 패턴입니다. 먼 카드는 작고 흐리며 느리게, 가까운 카드는 크고 넓게 움직여 깊이가 생깁니다. 멈춤 버튼으로 움직임을 세울 수 있습니다.",
  tags: [...BASE_TAGS, "CSS animation", "WCAG 2.2.2"],
  loadGuide: () => import("@/entities/pattern/catalog/floating-cards/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/floating-cards/FloatingCardsDemo").then(
      (m) => m.FloatingCardsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/floating-cards/FloatingCardsThumbnail").then(
      (m) => m.FloatingCardsThumbnail,
    ),
  sources: [
    {
      fileName: "FloatingCards.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/floating-cards/FloatingCards.tsx?raw"),
    },
    {
      fileName: "FloatingCardsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/floating-cards/FloatingCardsDemo.tsx?raw"),
    },
  ],
};
