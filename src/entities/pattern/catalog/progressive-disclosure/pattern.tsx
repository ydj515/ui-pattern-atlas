import { type Pattern } from "@/entities/pattern/model/pattern";

export const progressiveDisclosurePattern: Pattern = {
  slug: "progressive-disclosure",

  kind: "concept",
  name: "Progressive Disclosure",
  nameKo: "점진적 공개",
  aliases: [
    "단계적 공개",
    "점진적 노출",
    "고급 옵션",
    "고급 설정 펼치기",
    "필요할 때만 펼치기",
    "필요할 때만 보여주기",
    "아직 쓸 일 없는 옵션 숨기기",
    "안 쓰는 옵션 숨기기",
    "조건부 옵션",
    "애플",
    "Apple",
    "progressive disclosure",
    "staged disclosure",
  ],
  category: "ux-laws",
  example: {
    service: "애플",
    title: "기본 인쇄만 보여 주고 고급 옵션 접기",
  },
  summary: "지금 필요한 것만 보여 주고 나머지는 필요할 때 연다",
  description:
    "처음에는 꼭 필요한 정보와 선택지만 보여 주고, 고급 옵션이나 아직 쓸 일이 없는 옵션은 숨겼다가 필요할 때만 펼쳐 보여 주는 원리입니다. 처음 마주하는 화면 부담을 줄이면서도 숙련자에게 필요한 설정은 남겨 둡니다.",
  tags: ["UX 법칙", "UX 심리"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/progressive-disclosure/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/progressive-disclosure/ProgressiveDisclosureDemo").then(
      (m) => m.ProgressiveDisclosureDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/progressive-disclosure/ProgressiveDisclosureThumbnail").then(
      (m) => m.ProgressiveDisclosureThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/progressive-disclosure/ProgressiveDisclosureDemo.tsx?raw"),
};
