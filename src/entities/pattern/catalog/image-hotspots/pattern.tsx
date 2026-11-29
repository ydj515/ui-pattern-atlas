import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const imageHotspotsPattern: Pattern = {
  slug: "image-hotspots",
  name: "Image Hotspots",
  nameKo: "이미지 핫스팟",
  aliases: [
    "핫스팟",
    "이미지 마커",
    "사진 위 설명",
    "제품 부위 설명",
    "hotspots",
    "image markers",
    "interactive image",
    "annotated image",
  ],
  category: "card-gallery",
  summary: "이미지 위 표시를 눌러 그 부분의 설명 열기",
  description:
    "사진이나 그림의 설명할 부분마다 표시를 두고, 표시를 누르면 그 부분에 대한 짧은 설명이 옆에 열리는 패턴입니다. 다른 표시를 누르면 설명이 바뀌어 위치와 내용을 함께 익힙니다.",
  tags: [...BASE_TAGS, "Annotations", "Product tour"],
  loadGuide: () => import("@/entities/pattern/catalog/image-hotspots/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/image-hotspots/ImageHotspotsDemo").then(
      (m) => m.ImageHotspotsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/image-hotspots/ImageHotspotsThumbnail").then(
      (m) => m.ImageHotspotsThumbnail,
    ),
  sources: [
    {
      fileName: "ImageHotspots.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/image-hotspots/ImageHotspots.tsx?raw"),
    },
    {
      fileName: "ImageHotspotsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/image-hotspots/ImageHotspotsDemo.tsx?raw"),
    },
  ],
};
