import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const contextPillsPattern: Pattern = {
  slug: "context-pills",

  name: "Context Pills",
  nameKo: "컨텍스트 관리",
  aliases: [
    "참조 컨텍스트",
    "AI 메모리 칩",
    "컨텍스트 칩",
    "context chips",
    "AI memory pills",
    "AI가 참고하는 파일과 기억 빼기",
  ],
  category: "ai",
  summary: "AI가 참고 중인 파일과 기억을 칩으로 보여 주고 필요 없는 항목을 제외하는 UI",
  description:
    "질문을 보내기 전에 AI가 현재 참조하고 있는 문서, 규칙, 이전 대화 기억을 칩 목록으로 드러내고 개별적으로 빼거나 되살릴 수 있게 하는 패턴입니다.",
  tags: [...BASE_TAGS, "Context", "Memory", "Chips"],
  loadGuide: () => import("@/entities/pattern/catalog/context-pills/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/context-pills/ContextPillsDemo").then(
      (m) => m.ContextPillsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/context-pills/ContextPillsThumbnail").then(
      (m) => m.ContextPillsThumbnail,
    ),
  sources: [
    {
      fileName: "ContextPills.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/context-pills/ContextPills.tsx?raw"),
    },
    {
      fileName: "ContextPillsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/context-pills/ContextPillsDemo.tsx?raw"),
    },
  ],
};
