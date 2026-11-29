import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const inlineAiPattern: Pattern = {
  slug: "inline-ai",

  name: "Inline AI",
  nameKo: "인라인 AI 호출",
  aliases: [
    "슬래시 AI",
    "에디터 AI 명령",
    "문장 다듬기 팝오버",
    "slash command AI",
    "inline assistant",
    "글 쓰다가 바로 AI 불러오기",
  ],
  category: "ai",
  summary: "에디터 안에서 흐름을 끊지 않고 바로 AI 명령을 호출해 문장을 다듬는 패턴",
  description:
    "별도의 채팅창으로 이동하지 않고 글이나 메모를 작성하던 위치에서 `/` 명령이나 버튼으로 AI를 호출하는 패턴입니다. 제안 결과를 원문 바로 아래에서 미리 보고 적용하거나 취소할 수 있습니다.",
  tags: [...BASE_TAGS, "Slash command", "Inline editing"],
  loadGuide: () => import("@/entities/pattern/catalog/inline-ai/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/inline-ai/InlineAiDemo").then((m) => m.InlineAiDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/inline-ai/InlineAiThumbnail").then(
      (m) => m.InlineAiThumbnail,
    ),
  sources: [
    {
      fileName: "InlineAi.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/inline-ai/InlineAi.tsx?raw"),
    },
    {
      fileName: "InlineAiDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/inline-ai/InlineAiDemo.tsx?raw"),
    },
  ],
};
