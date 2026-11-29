import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";
export const columnMappingPattern: Pattern = {
  slug: "column-mapping",
  name: "Column Mapping",
  nameKo: "CSV 열 매핑",
  aliases: ["import field matching", "가져오기 필드 연결"],
  category: "list-table",
  summary: "원본 열을 대상 필드에 연결하고 실제 예시 값으로 연결 결과를 확인합니다.",
  description:
    "가져오는 파일마다 열 이름이나 순서가 다를 때 사용하는 패턴입니다. 원본 열을 대상 필드에 연결하고 실제 예시 값으로 연결 결과를 확인합니다.",
  tags: [...BASE_TAGS, "Column Mapping"],
  loadGuide: () => import("@/entities/pattern/catalog/column-mapping/guide").then((m) => m.guide),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/column-mapping/ColumnMappingThumbnail").then(
      (m) => m.ColumnMappingThumbnail,
    ),
  loadPreview: () =>
    import("@/entities/pattern/catalog/column-mapping/ColumnMappingDemo").then(
      (m) => m.ColumnMappingDemo,
    ),
  sources: [
    {
      fileName: "ColumnMapping.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/column-mapping/ColumnMapping.tsx?raw"),
    },
    {
      fileName: "ColumnMappingDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/column-mapping/ColumnMappingDemo.tsx?raw"),
    },
  ],
};
