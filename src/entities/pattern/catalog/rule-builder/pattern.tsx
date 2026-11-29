import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const ruleBuilderPattern: Pattern = {
  slug: "rule-builder",
  name: "Rule Builder",
  nameKo: "조건 빌더",
  aliases: [
    "조건 조합",
    "세그먼트 빌더",
    "쿼리 빌더",
    "타깃 조건",
    "AND OR 조건",
    "rule builder",
    "query builder",
    "segment builder",
    "condition builder",
  ],
  category: "search-discovery",
  summary: "조건을 더하고 모두 충족·하나 이상 충족을 바꿔 대상을 정의",
  description:
    "여러 조건을 추가하고 모두 충족(교집합)과 하나 이상 충족(합집합) 중 조합 방식을 골라 대상 집합을 만드는 패턴입니다. 조건을 바꿀 때마다 대상 수가 다시 계산되어 차이를 바로 확인합니다.",
  tags: [...BASE_TAGS, "Segmentation", "AND/OR logic"],
  loadGuide: () => import("@/entities/pattern/catalog/rule-builder/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/rule-builder/RuleBuilderDemo").then(
      (m) => m.RuleBuilderDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/rule-builder/RuleBuilderThumbnail").then(
      (m) => m.RuleBuilderThumbnail,
    ),
  sources: [
    {
      fileName: "RuleBuilder.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/rule-builder/RuleBuilder.tsx?raw"),
    },
    {
      fileName: "RuleBuilderDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/rule-builder/RuleBuilderDemo.tsx?raw"),
    },
  ],
};
