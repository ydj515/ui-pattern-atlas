import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const mindMapPattern: Pattern = {
  slug: "mind-map",
  name: "Mind Map",
  nameKo: "마인드맵",
  aliases: ["생각 지도", "아이디어 맵", "브레인스토밍", "mind map", "idea map", "brainstorming"],
  category: "diagram",
  summary: "중심 주제에서 뻗은 가지로 아이디어를 묶고 접었다 펴며 정리",
  description:
    "중심 주제에서 하위 아이디어가 가지처럼 뻗어 나가게 그리는 다이어그램입니다. 팝업스토어 기획의 장소·일정·홍보·예산 가지를 눌러 아이디어를 펼치거나 접으면, 맵이 펼친 가지만큼 자리를 내어 정리됩니다.",
  tags: [...BASE_TAGS, "Brainstorming"],
  loadGuide: () => import("@/entities/pattern/catalog/mind-map/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/mind-map/MindMapDemo").then((m) => m.MindMapDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/mind-map/MindMapThumbnail").then((m) => m.MindMapThumbnail),
  sources: [
    {
      fileName: "MindMap.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/mind-map/MindMap.tsx?raw"),
    },
    {
      fileName: "MindMapDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/mind-map/MindMapDemo.tsx?raw"),
    },
  ],
};
