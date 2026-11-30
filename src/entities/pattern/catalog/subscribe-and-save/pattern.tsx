import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const subscribeAndSavePattern: Pattern = {
  slug: "subscribe-and-save",
  name: "Subscribe and Save",
  nameKo: "정기 배송 주기 선택",
  aliases: [
    "정기 배송",
    "구독 할인",
    "배송 주기",
    "정기 구매",
    "subscribe and save",
    "subscription purchase",
  ],
  category: "checkout",
  summary: "한 번 구매와 정기 배송 가격을 나란히 두고, 주기를 바꾸면 다음 배송일을 바로 갱신하기",
  description:
    "정기 배송 주기 선택은 한 번 구매와 정기 배송 가격을 나란히 보여 주고, 정기 배송을 고르면 배송 주기를 정하게 합니다. 주기를 바꾸면 다음 배송일과 4주 비용이 바로 바뀌고, 건너뛰기·해지 조건은 버튼 위에 미리 보여 줍니다.",
  tags: [...BASE_TAGS, "Subscriptions", "Pricing"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/subscribe-and-save/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/subscribe-and-save/SubscribeAndSaveDemo").then(
      (m) => m.SubscribeAndSaveDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/subscribe-and-save/SubscribeAndSaveThumbnail").then(
      (m) => m.SubscribeAndSaveThumbnail,
    ),
  sources: [
    {
      fileName: "SubscribeAndSave.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/subscribe-and-save/SubscribeAndSave.tsx?raw"),
    },
    {
      fileName: "SubscribeAndSaveDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/subscribe-and-save/SubscribeAndSaveDemo.tsx?raw"),
    },
  ],
};
