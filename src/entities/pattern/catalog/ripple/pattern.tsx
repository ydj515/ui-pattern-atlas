import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const ripplePattern: Pattern = {
  slug: "ripple",
  name: "Ripple",
  nameKo: "리플",
  aliases: ["물결 효과", "누름 물결", "ripple effect", "touch ripple", "ink"],
  category: "motion",
  summary: "누른 자리에서 물결이 퍼짐",
  description:
    "버튼을 누른 지점에서 옅은 원이 퍼져 나가 눌렸음을 알려 주는 패턴입니다. 마우스와 손가락은 누른 자리에서, 키보드는 가운데에서 퍼집니다.",
  tags: [...BASE_TAGS, "Pointer events", "Keyframes"],
  loadGuide: () => import("@/entities/pattern/catalog/ripple/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/ripple/RippleDemo").then((m) => m.RippleDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/ripple/RippleThumbnail").then((m) => m.RippleThumbnail),
  sources: [
    {
      fileName: "RippleButton.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/ripple/RippleButton.tsx?raw"),
    },
    {
      fileName: "RippleDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/ripple/RippleDemo.tsx?raw"),
    },
  ],
};
