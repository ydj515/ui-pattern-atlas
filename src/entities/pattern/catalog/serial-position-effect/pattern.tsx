import { type Pattern } from "@/entities/pattern/model/pattern";

export const serialPositionEffectPattern: Pattern = {
  slug: "serial-position-effect",

  kind: "concept",
  name: "Serial Position Effect",
  nameKo: "계열 위치 효과",
  aliases: [
    "초두 효과",
    "최신 효과",
    "처음과 끝 기억",
    "인스타그램",
    "Instagram",
    "primacy effect",
    "recency effect",
  ],
  category: "ux-laws",
  example: {
    service: "인스타그램",
    title: "하단 탭 맨 앞과 맨 끝에 홈·프로필 고정 배치",
  },
  summary: "목록에서 맨 처음과 맨 마지막 항목이 가장 잘 기억된다",
  description:
    "사람은 여러 항목을 순서대로 볼 때 첫 항목(초두 효과)과 마지막 항목(최신 효과)을 가운데 항목보다 훨씬 잘 기억합니다. 내비게이션과 요약 화면에서 핵심 동작을 양 끝에 배치하는 근거가 됩니다.",
  tags: ["UX 법칙", "UX 심리"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/serial-position-effect/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/serial-position-effect/SerialPositionEffectDemo").then(
      (m) => m.SerialPositionEffectDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/serial-position-effect/SerialPositionEffectThumbnail").then(
      (m) => m.SerialPositionEffectThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/serial-position-effect/SerialPositionEffectDemo.tsx?raw"),
};
