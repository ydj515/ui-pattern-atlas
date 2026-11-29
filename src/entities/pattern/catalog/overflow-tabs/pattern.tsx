import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";
export const overflowTabsPattern: Pattern = {
  slug: "overflow-tabs",
  name: "Overflow Tabs",
  nameKo: "넘치는 탭 접기",
  aliases: ["responsive priority navigation", "더 보기 탭"],
  category: "disclosure",
  summary: "공간이 부족하면 뒤쪽 탭을 더 보기로 옮기고 선택한 화면을 유지합니다.",
  description:
    "패널 너비가 바뀌어도 자주 쓰는 앞쪽 항목을 유지할 때 사용하는 패턴입니다. 공간이 부족하면 뒤쪽 탭을 더 보기로 옮기고 선택한 화면을 유지합니다.",
  tags: [...BASE_TAGS, "Overflow Tabs"],
  loadGuide: () => import("@/entities/pattern/catalog/overflow-tabs/guide").then((m) => m.guide),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/overflow-tabs/OverflowTabsThumbnail").then(
      (m) => m.OverflowTabsThumbnail,
    ),
  loadPreview: () =>
    import("@/entities/pattern/catalog/overflow-tabs/OverflowTabsDemo").then(
      (m) => m.OverflowTabsDemo,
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
