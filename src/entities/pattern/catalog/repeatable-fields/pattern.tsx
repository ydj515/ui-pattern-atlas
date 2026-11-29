import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const repeatableFieldsPattern: Pattern = {
  slug: "repeatable-fields",
  name: "Repeatable Fields",
  nameKo: "반복 입력 그룹",
  aliases: [
    "행 추가",
    "품목 추가",
    "입력 행 반복",
    "동적 폼 필드",
    "repeatable fields",
    "repeater",
    "dynamic form fields",
    "line items",
    "field array",
  ],
  category: "text-input",
  summary: "함께 입력하는 필드 묶음을 한 행씩 추가하고 지우기",
  description:
    "품명과 수량처럼 짝을 이뤄 입력하는 필드를 한 행으로 묶고, 필요한 만큼 행을 추가하거나 지우는 패턴입니다. 행을 더하면 새 행의 첫 칸으로, 지우면 그 자리를 이어받은 행으로 포커스가 이어집니다.",
  tags: [...BASE_TAGS, "Dynamic fields", "Line items"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/repeatable-fields/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/repeatable-fields/RepeatableFieldsDemo").then(
      (m) => m.RepeatableFieldsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/repeatable-fields/RepeatableFieldsThumbnail").then(
      (m) => m.RepeatableFieldsThumbnail,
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
