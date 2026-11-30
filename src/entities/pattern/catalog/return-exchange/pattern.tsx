import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const returnExchangePattern: Pattern = {
  slug: "return-exchange",
  name: "Return and Exchange",
  nameKo: "반품·교환 신청",
  aliases: [
    "반품",
    "교환",
    "반품 신청",
    "교환 신청",
    "return and exchange",
    "return request",
    "exchange request",
  ],
  category: "checkout",
  summary: "주문 일부만 골라 교환·반품하고, 사유에 따라 배송비 부담을 미리 보여 주기",
  description:
    "반품·교환 신청은 주문 상품 중 고른 것만 교환하거나 반품하게 하는 화면입니다. 사유에 따라 배송비를 누가 내는지가 달라지므로 신청 전에 배송비와 환불 금액을 문장으로 보여 주고, 교환은 바꿀 사이즈를 고른 뒤에만 신청할 수 있게 합니다.",
  tags: [...BASE_TAGS, "After purchase", "Shipping fees"],
  loadGuide: () => import("@/entities/pattern/catalog/return-exchange/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/return-exchange/ReturnExchangeDemo").then(
      (m) => m.ReturnExchangeDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/return-exchange/ReturnExchangeThumbnail").then(
      (m) => m.ReturnExchangeThumbnail,
    ),
  sources: [
    {
      fileName: "ReturnExchange.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/return-exchange/ReturnExchange.tsx?raw"),
    },
    {
      fileName: "ReturnExchangeDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/return-exchange/ReturnExchangeDemo.tsx?raw"),
    },
  ],
};
