import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const cardStackHoverPattern: Pattern = {
  slug: "card-stack-hover",
  name: "Card Stack Hover",
  nameKo: "카드 스택 호버",
  aliases: ["앨범 카드", "펼쳐지는 사진 묶음", "photo stack", "fan out cards", "album preview"],
  category: "card-gallery",
  summary: "겹친 사진이 포인터나 포커스에 부채꼴로 펼쳐지는 앨범 카드",
  description:
    "앨범 카드에 포인터를 올리거나 키보드로 포커스하면 겹쳐 있던 사진 세 장이 부채꼴로 펼쳐져 안에 든 사진을 미리 보여 주는 패턴입니다. 호버가 없는 터치 화면에서는 펼치기 버튼으로 같은 미리보기를 엽니다.",
  tags: [...BASE_TAGS, "CSS transform", "aria-pressed"],
  loadGuide: () => import("@/entities/pattern/catalog/card-stack-hover/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/card-stack-hover/CardStackDemo").then(
      (m) => m.CardStackDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/card-stack-hover/CardStackThumbnail").then(
      (m) => m.CardStackThumbnail,
    ),
  sources: [
    {
      fileName: "CardStack.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/card-stack-hover/CardStack.tsx?raw"),
    },
    {
      fileName: "CardStackDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/card-stack-hover/CardStackDemo.tsx?raw"),
    },
  ],
};
