import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const twoByTwoMatrixPattern: Pattern = {
  slug: "two-by-two-matrix",
  name: "2×2 Matrix",
  nameKo: "2×2 매트릭스",
  aliases: [
    "사분면",
    "우선순위 매트릭스",
    "영향도 노력 매트릭스",
    "아이젠하워 매트릭스",
    "2x2 matrix",
    "impact effort matrix",
  ],
  category: "diagram",
  summary: "두 기준으로 나눈 네 칸에 항목을 옮겨 놓으며 우선순위 정하기",
  description:
    "영향도와 노력처럼 두 기준으로 화면을 네 칸으로 나누고 항목을 알맞은 칸에 두는 다이어그램입니다. 개선 과제를 드래그하거나 방향키로 다른 칸에 옮기면 칸 이름이 곧 우선순위가 되고, 옮긴 결과를 바로 알려 줍니다.",
  tags: [...BASE_TAGS, "Prioritization", "Drag and drop"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/two-by-two-matrix/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/two-by-two-matrix/TwoByTwoMatrixDemo").then(
      (m) => m.TwoByTwoMatrixDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/two-by-two-matrix/TwoByTwoMatrixThumbnail").then(
      (m) => m.TwoByTwoMatrixThumbnail,
    ),
  sources: [
    {
      fileName: "TwoByTwoMatrix.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/two-by-two-matrix/TwoByTwoMatrix.tsx?raw"),
    },
    {
      fileName: "TwoByTwoMatrixDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/two-by-two-matrix/TwoByTwoMatrixDemo.tsx?raw"),
    },
  ],
};
