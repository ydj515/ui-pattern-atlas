import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const slashCommandMenuPattern: Pattern = {
  slug: "slash-command-menu",
  name: "Slash Command Menu",
  nameKo: "슬래시 명령 메뉴",
  aliases: ["슬래시 메뉴", "블록 명령", "/ 명령", "slash command", "slash menu", "block menu"],
  category: "text-input",
  summary: "본문에서 /를 입력해 블록을 고르고, 입력한 글자는 명령으로 바꾸기",
  description:
    "슬래시 명령 메뉴는 문서 본문에서 /를 입력하면 넣을 수 있는 블록 목록을 띄웁니다. 이어 입력한 글자로 목록을 좁히고 Enter로 고르면 입력한 /표 같은 글자가 그 블록으로 바뀌며, Escape를 누르면 입력한 글자는 그대로 남습니다.",
  tags: [...BASE_TAGS, "Editors", "Keyboard"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/slash-command-menu/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/slash-command-menu/SlashCommandMenuDemo").then(
      (m) => m.SlashCommandMenuDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/slash-command-menu/SlashCommandMenuThumbnail").then(
      (m) => m.SlashCommandMenuThumbnail,
    ),
  sources: [
    {
      fileName: "SlashCommandMenu.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/slash-command-menu/SlashCommandMenu.tsx?raw"),
    },
    {
      fileName: "SlashCommandMenuDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/slash-command-menu/SlashCommandMenuDemo.tsx?raw"),
    },
  ],
};
