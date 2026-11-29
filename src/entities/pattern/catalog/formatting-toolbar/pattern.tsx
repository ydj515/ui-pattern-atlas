import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const formattingToolbarPattern: Pattern = {
  slug: "formatting-toolbar",

  name: "Floating Formatting Toolbar",
  nameKo: "서식 툴바",
  aliases: [
    "버블 메뉴",
    "플로팅 툴바",
    "텍스트 서식 바",
    "bubble menu",
    "rich text toolbar",
    "selection toolbar",
    "글자 선택하면 뜨는 서식 메뉴",
  ],
  category: "text-input",
  summary: "텍스트를 선택할 때 바로 위에 나타나 굵게·기울임·코드 서식을 적용하는 툴바",
  description:
    "상단에 툴바를 늘 고정해 두지 않고, 사용자가 글자를 선택했을 때만 선택 영역 가까이에 나타나는 미니 서식 툴바입니다. 글쓰기 화면을 깔끔하게 유지하면서 포인터 이동 거리를 줄입니다.",
  tags: [...BASE_TAGS, "Toolbar", "Rich text", "Bubble menu"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/formatting-toolbar/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/formatting-toolbar/FormattingToolbarDemo").then(
      (m) => m.FormattingToolbarDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/formatting-toolbar/FormattingToolbarThumbnail").then(
      (m) => m.FormattingToolbarThumbnail,
    ),
  sources: [
    {
      fileName: "FormattingToolbar.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/formatting-toolbar/FormattingToolbar.tsx?raw"),
    },
    {
      fileName: "FormattingToolbarDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/formatting-toolbar/FormattingToolbarDemo.tsx?raw"),
    },
  ],
};
