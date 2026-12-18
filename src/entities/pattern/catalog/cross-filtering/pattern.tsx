import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const crossFilteringPattern: Pattern = {
  slug: "cross-filtering",
  name: "Cross-filtering",
  nameKo: "크로스 필터링",
  aliases: [
    "크로스 필터",
    "연동 필터",
    "대시보드 필터",
    "차트 클릭 필터",
    "cross filter",
    "linked charts",
    "dashboard filter",
  ],
  category: "data-viz",
  summary: "막대 하나를 눌러 같은 대시보드의 지표와 차트를 그 범주로 좁히기",
  description:
    "매장별 매출 막대 하나를 누르면 매출·주문·객단가와 요일별 추이, 메뉴별 비중이 모두 그 매장 기준으로 바뀌는 패턴입니다. 같은 막대를 다시 누르거나 전체 보기를 누르면 모든 매장으로 돌아옵니다. 기간을 드래그하는 차트 구간 선택과 달리 매장 같은 개별 범주를 골라 거릅니다.",
  tags: [...BASE_TAGS, "Linked views", "aria-pressed"],
  loadGuide: () => import("@/entities/pattern/catalog/cross-filtering/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/cross-filtering/CrossFilterDemo").then(
      (m) => m.CrossFilterDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/cross-filtering/CrossFilterThumbnail").then(
      (m) => m.CrossFilterThumbnail,
    ),
  sources: [
    {
      fileName: "CrossFilter.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/cross-filtering/CrossFilter.tsx?raw"),
    },
    {
      fileName: "CrossFilterDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/cross-filtering/CrossFilterDemo.tsx?raw"),
    },
  ],
};
