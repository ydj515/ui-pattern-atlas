import { type Pattern } from "@/entities/pattern/model/pattern";

export const statusQuoBiasPattern: Pattern = {
  slug: "status-quo-bias",

  kind: "concept",
  name: "Status Quo Bias",
  nameKo: "현상 유지 편향",
  aliases: [
    "현재 상태 유지",
    "변화 저항",
    "전환 부담",
    "깃허브",
    "GitHub",
    "inertia bias",
    "resistance to change",
  ],
  category: "cognitive-bias",
  example: {
    service: "깃허브",
    title: "새 UI 미리보기와 언제든 이전 화면 복귀 토글",
  },
  summary: "더 나은 대안이 있어도 익숙한 현재 상태를 그대로 유지하려는 경향",
  description:
    "사람은 새로운 선택으로 얻을 이득보다 변화에 따르는 수고와 불확실성을 더 크게 느껴 지금 상태를 유지하려 합니다. 바꿀 때의 차이와 안전한 되돌리기 경로를 명확히 보여 주면 전환 부담을 낮출 수 있습니다.",
  tags: ["인지 편향", "UX 심리"],
  loadGuide: () => import("@/entities/pattern/catalog/status-quo-bias/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/status-quo-bias/StatusQuoBiasDemo").then(
      (m) => m.StatusQuoBiasDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/status-quo-bias/StatusQuoBiasThumbnail").then(
      (m) => m.StatusQuoBiasThumbnail,
    ),
  loadDemoSource: () =>
    import("@/entities/pattern/catalog/status-quo-bias/StatusQuoBiasDemo.tsx?raw"),
};
