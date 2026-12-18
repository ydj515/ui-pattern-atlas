import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const dividerPattern: Pattern = {
  slug: "divider",

  name: "Divider",
  nameKo: "구분선",
  aliases: ["디바이더", "구분 선", "가로선", "separator", "hr"],
  category: "layout",
  summary: "내용 묶음 사이를 가르는 선",
  description:
    "성격이 다른 내용 묶음 사이에 얇은 선을 넣어 어디서 나뉘는지 보여 주는 패턴입니다. 모든 행이 아니라 묶음 사이에만 둡니다.",
  tags: [...BASE_TAGS, "hr", "separator"],
  loadGuide: () => import("@/entities/pattern/catalog/divider/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/divider/DividerDemo").then((m) => m.DividerDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/divider/DividerThumbnail").then((m) => m.DividerThumbnail),
  sources: [
    {
      fileName: "Divider.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/divider/Divider.tsx?raw"),
    },
    {
      fileName: "DividerDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/divider/DividerDemo.tsx?raw"),
    },
  ],
};
