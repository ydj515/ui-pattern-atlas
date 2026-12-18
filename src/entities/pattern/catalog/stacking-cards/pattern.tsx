import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const stackingCardsPattern: Pattern = {
  slug: "stacking-cards",
  name: "Stacking Cards on Scroll",
  nameKo: "스크롤 카드 쌓기",
  aliases: ["카드 쌓기", "스택 카드", "고정 카드 스크롤", "sticky cards", "card stack scroll"],
  category: "motion",
  summary: "스크롤하면 다음 카드가 위로 겹쳐 쌓이기",
  description:
    "카드가 하나씩 위쪽에 고정되고, 스크롤하면 다음 카드가 올라와 앞 카드 위에 겹쳐 쌓이는 패턴입니다. 예시에서는 모임통장 기능 카드 네 장이 차례로 쌓이고, 덮인 카드는 조금 작아지고 어두워져 가장자리만 남습니다.",
  tags: [...BASE_TAGS, "position: sticky", "Scroll events"],
  loadGuide: () => import("@/entities/pattern/catalog/stacking-cards/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/stacking-cards/StackingCardsDemo").then(
      (m) => m.StackingCardsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/stacking-cards/StackingCardsThumbnail").then(
      (m) => m.StackingCardsThumbnail,
    ),
  sources: [
    {
      fileName: "StackingCards.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/stacking-cards/StackingCards.tsx?raw"),
    },
    {
      fileName: "StackingCardsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/stacking-cards/StackingCardsDemo.tsx?raw"),
    },
  ],
};
