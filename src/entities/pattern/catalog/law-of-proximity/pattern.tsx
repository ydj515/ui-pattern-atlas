import { type Pattern } from "@/entities/pattern/model/pattern";

export const lawOfProximityPattern: Pattern = {
  slug: "law-of-proximity",

  kind: "concept",
  name: "Law of Proximity",
  nameKo: "근접성의 법칙",
  aliases: [
    "게슈탈트 근접성",
    "가까운 요소 묶기",
    "여백 그룹핑",
    "토스",
    "Toss",
    "gestalt proximity",
    "visual grouping",
  ],
  category: "ux-laws",
  example: {
    service: "토스",
    title: "계좌와 송금 버튼을 여백 차이로 묶어 보여 주기",
  },
  summary: "가까이 놓인 요소일수록 서로 관련된 하나의 그룹으로 인식된다",
  description:
    "게슈탈트 심리학의 핵심 원리로, 물리적으로 가까이 배치된 요소들은 선이나 상자가 없어도 같은 묶음으로 보입니다. 관련 요소 사이는 좁히고 다른 그룹 사이는 넓히면 화면 구조가 즉시 읽힙니다.",
  tags: ["UX 법칙", "게슈탈트"],
  loadGuide: () => import("@/entities/pattern/catalog/law-of-proximity/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/law-of-proximity/LawOfProximityDemo").then(
      (m) => m.LawOfProximityDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/law-of-proximity/LawOfProximityThumbnail").then(
      (m) => m.LawOfProximityThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/law-of-proximity/LawOfProximityDemo.tsx?raw"),
};
