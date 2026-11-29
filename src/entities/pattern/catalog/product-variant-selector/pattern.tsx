import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const productVariantSelectorPattern: Pattern = {
  slug: "product-variant-selector",
  name: "Product Variant Selector",
  nameKo: "상품 옵션 조합 선택기",
  aliases: [
    "상품 옵션",
    "색상 사이즈 선택",
    "옵션 품절",
    "variant selector",
    "product options",
    "size and color picker",
  ],
  category: "checkout",
  summary: "색상·사이즈 조합의 재고에 맞춰 옵션을 고르고 구매 버튼 상태를 갱신",
  description:
    "색상과 사이즈처럼 여러 옵션을 조합해 고르는 상품 화면 패턴입니다. 고른 색상에서 품절인 사이즈는 글자로 표시해 막고, 색상을 바꿔 이미 고른 사이즈가 품절이 되면 몰래 바꾸지 않고 선택을 풀어 이유를 알려 줍니다.",
  tags: [...BASE_TAGS, "Variants", "Stock"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/product-variant-selector/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/product-variant-selector/ProductVariantSelectorDemo").then(
      (m) => m.ProductVariantSelectorDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/product-variant-selector/ProductVariantSelectorThumbnail").then(
      (m) => m.ProductVariantSelectorThumbnail,
    ),
  sources: [
    {
      fileName: "ProductVariantSelector.tsx",
      role: "Component",
      load: () =>
        import("@/shared/ui/patterns/product-variant-selector/ProductVariantSelector.tsx?raw"),
    },
    {
      fileName: "ProductVariantSelectorDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/product-variant-selector/ProductVariantSelectorDemo.tsx?raw"),
    },
  ],
};
