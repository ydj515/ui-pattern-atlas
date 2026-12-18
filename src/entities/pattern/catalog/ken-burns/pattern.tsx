import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const kenBurnsPattern: Pattern = {
  slug: "ken-burns",
  name: "Ken Burns Effect",
  nameKo: "켄 번스 효과",
  aliases: ["느린 확대", "사진 줌", "패닝", "ken burns", "slow zoom"],
  category: "motion",
  summary: "정지 사진이 천천히 확대되고 이동",
  description:
    "정지 사진을 천천히 확대하고 옆으로 옮겨 영상처럼 보이게 하는 표현입니다. 사진만 움직이고 제목은 제자리에 두어 읽기 쉽게 합니다.",
  tags: [...BASE_TAGS, "Keyframes", "WCAG 2.2.2"],
  loadGuide: () => import("@/entities/pattern/catalog/ken-burns/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/ken-burns/KenBurnsDemo").then((m) => m.KenBurnsDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/ken-burns/KenBurnsThumbnail").then(
      (m) => m.KenBurnsThumbnail,
    ),
  sources: [
    {
      fileName: "KenBurns.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/ken-burns/KenBurns.tsx?raw"),
    },
    {
      fileName: "KenBurnsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/ken-burns/KenBurnsDemo.tsx?raw"),
    },
  ],
};
