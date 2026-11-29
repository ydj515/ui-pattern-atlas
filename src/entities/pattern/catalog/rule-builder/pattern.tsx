import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";
export const ruleBuilderPattern: Pattern = {
  slug: "rule-builder",
  name: "Rule Builder",
  nameKo: "조건 빌더",
  aliases: ["query builder", "조건 그룹"],
  category: "search-discovery",
  summary: "조건을 선택하고 모두 또는 하나 이상을 만족하는 결과를 계산합니다.",
  description:
    "같은 조건 집합으로 교집합과 합집합을 구성할 때 사용하는 패턴입니다. 조건을 선택하고 모두 또는 하나 이상을 만족하는 결과를 계산합니다.",
  tags: [...BASE_TAGS, "Rule Builder"],
  loadGuide: () => import("@/entities/pattern/catalog/rule-builder/guide").then((m) => m.guide),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/rule-builder/RuleBuilderThumbnail").then(
      (m) => m.RuleBuilderThumbnail,
    ),
  loadPreview: () =>
    import("@/entities/pattern/catalog/rule-builder/RuleBuilderDemo").then(
      (m) => m.RuleBuilderDemo,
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
