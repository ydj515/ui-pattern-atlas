import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const keyboardShortcutsModalPattern: Pattern = {
  slug: "keyboard-shortcuts-modal",

  name: "Keyboard Shortcuts Modal",
  nameKo: "단축키 안내 모달",
  aliases: [
    "단축키 치트시트",
    "키보드 단축키 목록",
    "핫키 안내",
    "shortcuts cheat sheet",
    "hotkey modal",
    "물음표 눌러서 단축키 보기",
  ],
  category: "overlay",
  summary: "? 키나 버튼으로 앱의 키보드 단축키 목록을 한눈에 보여 주는 안내 모달",
  description:
    "생산성 도구에서 지원하는 키보드 단축키를 기능별로 정리해 띄워 주는 참조 모달입니다. `<kbd>` 태그로 키 조합을 또렷하게 보여 주고 Escape로 바로 닫아 작업 흐름으로 돌아갑니다.",
  tags: [...BASE_TAGS, "kbd", "Shortcuts", "Dialog"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/keyboard-shortcuts-modal/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/keyboard-shortcuts-modal/KeyboardShortcutsModalDemo").then(
      (m) => m.KeyboardShortcutsModalDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/keyboard-shortcuts-modal/KeyboardShortcutsModalThumbnail").then(
      (m) => m.KeyboardShortcutsModalThumbnail,
    ),
  sources: [
    {
      fileName: "KeyboardShortcutsModal.tsx",
      role: "Component",
      load: () =>
        import("@/shared/ui/patterns/keyboard-shortcuts-modal/KeyboardShortcutsModal.tsx?raw"),
    },
    {
      fileName: "KeyboardShortcutsModalDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/keyboard-shortcuts-modal/KeyboardShortcutsModalDemo.tsx?raw"),
    },
  ],
};
