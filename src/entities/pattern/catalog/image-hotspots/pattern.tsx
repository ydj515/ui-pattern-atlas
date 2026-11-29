import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";
export const imageHotspotsPattern: Pattern = {
  slug: "image-hotspots",
  name: "Image Hotspots",
  nameKo: "이미지 핫스팟",
  aliases: ["interactive image markers", "이미지 설명점"],
  category: "card-gallery",
  summary: "이미지의 특정 위치를 선택해 그 부분에 대한 설명을 읽습니다.",
  description:
    "제품의 어느 부위를 설명하는지 위치가 중요할 때 사용하는 패턴입니다. 이미지의 특정 위치를 선택해 그 부분에 대한 설명을 읽습니다.",
  tags: [...BASE_TAGS, "Image Hotspots"],
  loadGuide: () => import("@/entities/pattern/catalog/image-hotspots/guide").then((m) => m.guide),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/image-hotspots/ImageHotspotsThumbnail").then(
      (m) => m.ImageHotspotsThumbnail,
    ),
  loadPreview: () =>
    import("@/entities/pattern/catalog/image-hotspots/ImageHotspotsDemo").then(
      (m) => m.ImageHotspotsDemo,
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
