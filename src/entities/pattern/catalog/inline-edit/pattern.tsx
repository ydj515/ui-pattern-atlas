import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const inlineEditPattern: Pattern = {
  slug: "inline-edit",

  name: "Inline Edit",
  nameKo: "인라인 편집",
  aliases: [
    "클릭해서 수정",
    "제자리 편집",
    "직접 수정",
    "click to edit",
    "edit in place",
    "제목 눌러서 바로 고치기",
  ],
  category: "text-input",
  summary: "텍스트를 눌러 별도 화면 없이 그 자리에서 바로 수정하고 저장하는 입력",
  description:
    "평소에는 깔끔한 텍스트로 보이다가 클릭하거나 포커스해 활성화하면 즉시 입력창으로 바뀌는 패턴입니다. Enter나 포커스 해제로 저장하고 Escape로 취소할 수 있습니다.",
  tags: [...BASE_TAGS, "Edit in place", "Focus management"],
  loadGuide: () => import("@/entities/pattern/catalog/inline-edit/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/inline-edit/InlineEditDemo").then((m) => m.InlineEditDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/inline-edit/InlineEditThumbnail").then(
      (m) => m.InlineEditThumbnail,
    ),
  sources: [
    {
      fileName: "InlineEdit.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/inline-edit/InlineEdit.tsx?raw"),
    },
    {
      fileName: "InlineEditDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/inline-edit/InlineEditDemo.tsx?raw"),
    },
  ],
};
