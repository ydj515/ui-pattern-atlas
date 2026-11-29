import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const pickupStoreFinderPattern: Pattern = {
  slug: "pickup-store-finder",
  name: "Pickup Store Finder",
  nameKo: "장바구니 픽업 지점 찾기",
  aliases: [
    "매장 픽업",
    "픽업 지점",
    "매장 재고 확인",
    "pickup store finder",
    "click and collect",
    "store pickup",
  ],
  category: "checkout",
  summary: "장바구니 전체를 픽업할 수 있는 지점을 지도와 목록에서 함께 찾기",
  description:
    "장바구니에 담긴 상품을 모두 받을 수 있는 매장을 지도 핀과 매장 목록으로 함께 보여 주는 패턴입니다. 수량을 바꾸면 모든 매장의 재고를 다시 따져 부족한 이유를 핀과 카드에 똑같이 표시하고, 고른 매장은 사용자가 바꿀 때까지 그대로 둡니다.",
  tags: [...BASE_TAGS, "Inventory", "Map"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/pickup-store-finder/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/pickup-store-finder/PickupStoreFinderDemo").then(
      (m) => m.PickupStoreFinderDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/pickup-store-finder/PickupStoreFinderThumbnail").then(
      (m) => m.PickupStoreFinderThumbnail,
    ),
  sources: [
    {
      fileName: "PickupStoreFinder.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/pickup-store-finder/PickupStoreFinder.tsx?raw"),
    },
    {
      fileName: "PickupStoreFinderDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/pickup-store-finder/PickupStoreFinderDemo.tsx?raw"),
    },
  ],
};
