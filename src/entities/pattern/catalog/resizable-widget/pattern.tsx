import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const resizableWidgetPattern: Pattern = {
  slug: "resizable-widget",
  name: "Resizable Widget",
  nameKo: "위젯 크기 조절",
  aliases: ["리사이즈 핸들", "위젯 크기 변경", "모서리 끌기", "resize handle", "widget resizing"],
  category: "gesture",
  summary: "위젯 모서리를 끌어 가로·세로 크기를 칸 단위로 바꾸기",
  description:
    "위젯 오른쪽 아래 손잡이를 끌면 가로·세로 크기가 격자 한 칸씩 바뀌고, 커진 만큼 지난달 비교와 분류별 지출처럼 더 많은 내용을 보여 주는 패턴입니다. 손잡이에 포커스를 두고 방향키로도 같은 크기를 고릅니다.",
  tags: [...BASE_TAGS, "Pointer Events", "WCAG 2.5.7"],
  loadGuide: () => import("@/entities/pattern/catalog/resizable-widget/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/resizable-widget/ResizableWidgetDemo").then(
      (m) => m.ResizableWidgetDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/resizable-widget/ResizableWidgetThumbnail").then(
      (m) => m.ResizableWidgetThumbnail,
    ),
  sources: [
    {
      fileName: "ResizableWidget.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/resizable-widget/ResizableWidget.tsx?raw"),
    },
    {
      fileName: "ResizableWidgetDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/resizable-widget/ResizableWidgetDemo.tsx?raw"),
    },
  ],
};
