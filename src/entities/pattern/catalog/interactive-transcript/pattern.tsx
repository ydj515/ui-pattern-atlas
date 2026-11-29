import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const interactiveTranscriptPattern: Pattern = {
  slug: "interactive-transcript",
  name: "Interactive Transcript",
  nameKo: "재생 연동 스크립트",
  aliases: [
    "스크립트",
    "자막 목록",
    "녹취록 탐색",
    "interactive transcript",
    "synced transcript",
    "transcript navigation",
  ],
  category: "navigation",
  summary: "재생 중인 문장을 강조하고 문장을 눌러 그 시점으로 이동",
  description:
    "영상·음성의 대본을 시간과 함께 보여 주고, 재생 중인 문장을 강조하는 패턴입니다. 문장을 누르면 그 시점으로 이동하고, 사용자가 직접 대본을 스크롤하면 자동 추적을 잠시 멈춰 읽던 자리를 지켜 줍니다.",
  tags: [...BASE_TAGS, "Media", "Seek"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/interactive-transcript/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/interactive-transcript/InteractiveTranscriptDemo").then(
      (m) => m.InteractiveTranscriptDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/interactive-transcript/InteractiveTranscriptThumbnail").then(
      (m) => m.InteractiveTranscriptThumbnail,
    ),
  sources: [
    {
      fileName: "InteractiveTranscript.tsx",
      role: "Component",
      load: () =>
        import("@/shared/ui/patterns/interactive-transcript/InteractiveTranscript.tsx?raw"),
    },
    {
      fileName: "InteractiveTranscriptDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/interactive-transcript/InteractiveTranscriptDemo.tsx?raw"),
    },
  ],
};
