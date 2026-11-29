import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const fillHandlePattern: Pattern = {
  slug: "fill-handle",
  name: "Fill Handle",
  nameKo: "채우기 핸들",
  aliases: [
    "자동 채우기",
    "연속 데이터 채우기",
    "드래그 채우기",
    "fill handle",
    "autofill",
    "fill series",
    "fill down",
  ],
  category: "list-table",
  summary: "선택 범위 모서리를 끌어 이어지는 값을 채우기",
  description:
    "표에서 고른 셀의 모서리 핸들을 끌면, 고른 값의 규칙을 이어 다음 셀들을 채우는 패턴입니다. 끄는 동안 채워질 범위와 값을 흐리게 미리 보여 주고, 손을 떼는 순간 값이 확정됩니다.",
  tags: [...BASE_TAGS, "Spreadsheet", "Series"],
  loadGuide: () => import("@/entities/pattern/catalog/fill-handle/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/fill-handle/FillHandleDemo").then((m) => m.FillHandleDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/fill-handle/FillHandleThumbnail").then(
      (m) => m.FillHandleThumbnail,
    ),
  sources: [
    {
      fileName: "FillHandle.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/fill-handle/FillHandle.tsx?raw"),
    },
    {
      fileName: "FillHandleDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/fill-handle/FillHandleDemo.tsx?raw"),
    },
  ],
};
