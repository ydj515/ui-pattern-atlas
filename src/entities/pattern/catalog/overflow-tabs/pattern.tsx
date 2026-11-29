import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const overflowTabsPattern: Pattern = {
  slug: "overflow-tabs",
  name: "Overflow Tabs",
  nameKo: "넘치는 탭 접기",
  aliases: [
    "탭 더 보기",
    "우선순위 탭",
    "priority plus",
    "priority+ navigation",
    "overflow tabs",
    "responsive tabs",
    "more tab",
  ],
  category: "disclosure",
  summary: "자리가 모자라면 뒤쪽 탭을 더 보기로 옮기기",
  description:
    "탭 줄의 폭이 좁아지면 들어가는 만큼만 앞쪽 탭을 남기고 나머지를 더 보기 버튼 안으로 옮기는 패턴입니다. 더 보기 안의 탭을 골라도 버튼이 그 탭 이름과 선택 표시를 이어받아 현재 위치를 잃지 않습니다.",
  tags: [...BASE_TAGS, "Priority+", "Responsive"],
  loadGuide: () => import("@/entities/pattern/catalog/overflow-tabs/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/overflow-tabs/OverflowTabsDemo").then(
      (m) => m.OverflowTabsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/overflow-tabs/OverflowTabsThumbnail").then(
      (m) => m.OverflowTabsThumbnail,
    ),
  sources: [
    {
      fileName: "OverflowTabs.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/overflow-tabs/OverflowTabs.tsx?raw"),
    },
    {
      fileName: "OverflowTabsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/overflow-tabs/OverflowTabsDemo.tsx?raw"),
    },
  ],
};
