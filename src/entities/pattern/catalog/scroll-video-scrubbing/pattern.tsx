import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const scrollVideoScrubbingPattern: Pattern = {
  slug: "scroll-video-scrubbing",
  name: "Scroll-driven Video Scrubbing",
  nameKo: "스크롤 영상 스크럽",
  aliases: ["영상 스크럽", "스크롤 영상", "스크롤 재생", "video scrub", "scroll-driven video"],
  category: "motion",
  summary: "스크롤 위치로 영상의 재생 시점 정하기",
  description:
    "장면을 화면에 고정해 두고 스크롤한 만큼 영상의 재생 시점을 앞뒤로 옮기는 패턴입니다. 예시에서는 내리면 무드 스탠드가 받침부터 갓까지 조립되고 불이 켜지며, 올리면 거꾸로 돌아갑니다. 현재 시간, 프레임과 단계 이름을 함께 보여 줍니다.",
  tags: [...BASE_TAGS, "Scroll events", "Render props"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/scroll-video-scrubbing/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/scroll-video-scrubbing/ScrollScrubDemo").then(
      (m) => m.ScrollScrubDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/scroll-video-scrubbing/ScrollScrubThumbnail").then(
      (m) => m.ScrollScrubThumbnail,
    ),
  sources: [
    {
      fileName: "ScrollScrub.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/scroll-video-scrubbing/ScrollScrub.tsx?raw"),
    },
    {
      fileName: "ScrollScrubDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/scroll-video-scrubbing/ScrollScrubDemo.tsx?raw"),
    },
  ],
};
