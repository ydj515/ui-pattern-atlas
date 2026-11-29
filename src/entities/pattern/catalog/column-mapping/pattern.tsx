import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const columnMappingPattern: Pattern = {
  slug: "column-mapping",
  name: "Column Mapping",
  nameKo: "CSV 열 매핑",
  aliases: [
    "열 매핑",
    "필드 매핑",
    "가져오기 필드 연결",
    "CSV 가져오기",
    "엑셀 가져오기",
    "column mapping",
    "field mapping",
    "import mapping",
  ],
  category: "list-table",
  summary: "업로드한 파일의 열을 서비스 필드에 연결하고 첫 행으로 확인",
  description:
    "CSV·엑셀 파일을 가져올 때 파일의 열을 서비스가 쓰는 필드에 하나씩 연결하는 패턴입니다. 열 이름이 달라도 사람이 짝을 정하고, 첫 행의 실제 값을 미리 보며 연결이 맞는지 확인합니다.",
  tags: [...BASE_TAGS, "CSV import", "Field mapping"],
  loadGuide: () => import("@/entities/pattern/catalog/column-mapping/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/column-mapping/ColumnMappingDemo").then(
      (m) => m.ColumnMappingDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/column-mapping/ColumnMappingThumbnail").then(
      (m) => m.ColumnMappingThumbnail,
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
