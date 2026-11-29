import { type Pattern } from "@/entities/pattern/model/pattern";

export const endowmentEffectPattern: Pattern = {
  slug: "endowment-effect",

  kind: "concept",
  name: "Endowment Effect",
  nameKo: "보유 효과",
  aliases: ["소유 효과", "내 것 애착", "드롭박스", "Dropbox", "endowment effect"],
  category: "habit-motivation",
  example: {
    service: "드롭박스",
    title: "무료 공간에 내 파일이 쌓인 뒤의 애착",
  },
  summary: "이미 내 것이라고 느끼면 더 높은 가치를 매긴다",
  description:
    "아직 갖지 않았을 때보다 한 번 내 공간에 파일·기록·설정이 쌓이고 나면 그 서비스의 가치를 더 크게 느끼고 계속 유지하려는 경향입니다. 무료 체험에서도 내 데이터를 언제든 내보낼 수 있게 보장해야 신뢰가 남습니다.",
  tags: ["습관과 동기", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/endowment-effect/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/endowment-effect/EndowmentEffectDemo").then(
      (m) => m.EndowmentEffectDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/endowment-effect/EndowmentEffectThumbnail").then(
      (m) => m.EndowmentEffectThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/endowment-effect/EndowmentEffectDemo.tsx?raw"),
};
