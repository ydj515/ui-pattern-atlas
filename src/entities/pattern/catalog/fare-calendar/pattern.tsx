import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const fareCalendarPattern: Pattern = {
  slug: "fare-calendar",
  name: "Fare Calendar",
  nameKo: "항공권 가격 달력",
  aliases: [
    "가격 달력",
    "최저가 달력",
    "날짜별 가격",
    "fare calendar",
    "price calendar",
    "low fare calendar",
  ],
  category: "special-input",
  summary: "날짜마다 최저가를 보여 주어 고르기 전에 비교",
  description:
    "달력의 날짜 칸마다 그날의 최저가를 함께 보여 주는 패턴입니다. 날짜를 누르기 전에 요일별 가격을 한눈에 비교할 수 있고, 가장 싼 날은 글자로도 표시되며, 고르면 아래 여정과 금액이 바뀝니다.",
  tags: [...BASE_TAGS, "Calendar", "Price comparison"],
  loadGuide: () => import("@/entities/pattern/catalog/fare-calendar/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/fare-calendar/FareCalendarDemo").then(
      (m) => m.FareCalendarDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/fare-calendar/FareCalendarThumbnail").then(
      (m) => m.FareCalendarThumbnail,
    ),
  sources: [
    {
      fileName: "FareCalendar.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/fare-calendar/FareCalendar.tsx?raw"),
    },
    {
      fileName: "FareCalendarDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/fare-calendar/FareCalendarDemo.tsx?raw"),
    },
  ],
};
