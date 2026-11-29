import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";
export const repeatableFieldsPattern: Pattern = {
  slug: "repeatable-fields",
  name: "Repeatable Fields",
  nameKo: "반복 입력 그룹",
  aliases: ["quote line items", "품목 추가"],
  category: "text-input",
  summary: "품명과 수량처럼 함께 입력하는 필드를 한 행씩 추가하거나 삭제합니다.",
  description:
    "행마다 같은 구조를 사용하고 입력할 행 수가 미리 정해지지 않았을 때 사용하는 패턴입니다. 품명과 수량처럼 함께 입력하는 필드를 한 행씩 추가하거나 삭제합니다.",
  tags: [...BASE_TAGS, "Repeatable Fields"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/repeatable-fields/guide").then((m) => m.guide),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/repeatable-fields/RepeatableFieldsThumbnail").then(
      (m) => m.RepeatableFieldsThumbnail,
    ),
  loadPreview: () =>
    import("@/entities/pattern/catalog/repeatable-fields/RepeatableFieldsDemo").then(
      (m) => m.RepeatableFieldsDemo,
    ),
  sources: [
    {
      fileName: "RepeatableFields.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/repeatable-fields/RepeatableFields.tsx?raw"),
    },
    {
      fileName: "RepeatableFieldsDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/repeatable-fields/RepeatableFieldsDemo.tsx?raw"),
    },
  ],
};
