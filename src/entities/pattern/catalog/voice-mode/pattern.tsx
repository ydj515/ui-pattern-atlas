import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const voiceModePattern: Pattern = {
  slug: "voice-mode",

  name: "Voice Mode",
  nameKo: "음성 대화 모드",
  aliases: [
    "AI 음성 대화",
    "보이스 모드",
    "음성 입력",
    "voice chat",
    "voice assistant",
    "말로 AI와 대화하기",
  ],
  category: "ai",
  summary: "듣기·생각·말하기 상태와 실시간 자막으로 AI와 음성 대화를 이어 가는 화면",
  description:
    "텍스트 입력창 대신 음성 입출력에 집중한 대화 모드입니다. 현재 듣는 중인지, 생각하는 중인지, 말하는 중인지 파형과 텍스트 상태로 분명히 보여 주고 언제든 대화를 멈출 수 있게 합니다.",
  tags: [...BASE_TAGS, "Voice UI", "Live captions", "Reduced motion"],
  loadGuide: () => import("@/entities/pattern/catalog/voice-mode/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/voice-mode/VoiceModeDemo").then((m) => m.VoiceModeDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/voice-mode/VoiceModeThumbnail").then(
      (m) => m.VoiceModeThumbnail,
    ),
  sources: [
    {
      fileName: "VoiceMode.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/voice-mode/VoiceMode.tsx?raw"),
    },
    {
      fileName: "VoiceModeDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/voice-mode/VoiceModeDemo.tsx?raw"),
    },
  ],
};
