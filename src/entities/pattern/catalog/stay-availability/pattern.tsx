import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const stayAvailabilityPattern: Pattern = {
  slug: "stay-availability",
  name: "Stay Availability",
  nameKo: "연속 숙박 가능일 선택",
  aliases: [
    "숙박 날짜 선택",
    "체크인 체크아웃",
    "숙박 재고",
    "stay availability",
    "check-in check-out picker",
    "night availability",
  ],
  category: "special-input",
  summary: "체크인 뒤에는 매진된 밤을 건너지 않는 체크아웃만 남기기",
  description:
    "숙소의 밤별 재고에 맞춰 체크인과 체크아웃을 고르는 패턴입니다. 체크인을 고르면 매진된 밤을 건너지 않고 닿을 수 있는 체크아웃 날짜만 남아서, 토요일 밤이 매진이면 토요일 체크아웃은 되지만 일요일은 안 됩니다.",
  tags: [...BASE_TAGS, "Date range", "Inventory"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/stay-availability/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/stay-availability/StayAvailabilityDemo").then(
      (m) => m.StayAvailabilityDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/stay-availability/StayAvailabilityThumbnail").then(
      (m) => m.StayAvailabilityThumbnail,
    ),
  sources: [
    {
      fileName: "StayAvailability.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/stay-availability/StayAvailability.tsx?raw"),
    },
    {
      fileName: "StayAvailabilityDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/stay-availability/StayAvailabilityDemo.tsx?raw"),
    },
  ],
};
