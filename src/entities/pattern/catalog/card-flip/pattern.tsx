import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const cardFlipPattern: Pattern = {
  slug: "card-flip",
  name: "Card Flip",
  nameKo: "카드 플립",
  aliases: ["뒤집기 카드", "플래시카드", "flip card", "flashcard", "rotateY"],
  category: "motion",
  summary: "카드를 뒤집어 반대 면의 내용 보여 주기",
  description:
    "단어 카드를 뒤집어 뒷면의 뜻을 확인하는 패턴입니다. 버튼을 누르면 카드가 세로축을 중심으로 돌아 반대 면이 나타나고, 다시 누르면 앞면으로 돌아옵니다. 동작 줄이기에서는 돌리지 않고 두 면을 페이드로 바꿉니다.",
  tags: [...BASE_TAGS, "CSS 3D transform", "inert"],
  loadGuide: () => import("@/entities/pattern/catalog/card-flip/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/card-flip/FlipCardDemo").then((m) => m.FlipCardDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/card-flip/FlipCardThumbnail").then(
      (m) => m.FlipCardThumbnail,
    ),
  sources: [
    {
      fileName: "FlipCard.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/card-flip/FlipCard.tsx?raw"),
    },
    {
      fileName: "FlipCardDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/card-flip/FlipCardDemo.tsx?raw"),
    },
  ],
};
