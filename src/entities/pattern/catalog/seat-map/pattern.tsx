import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const seatMapPattern: Pattern = {
  slug: "seat-map",
  name: "Seat Map",
  nameKo: "좌석 선택기",
  aliases: ["좌석 배치도", "좌석 예매", "자리 고르기", "seat map", "seat picker", "seat selection"],
  category: "special-input",
  summary: "배치도에서 빈 좌석을 골라 예매 내역에 바로 반영",
  description:
    "공연장·영화관의 실제 배치대로 좌석을 보여 주고, 빈 좌석을 눌러 고르거나 취소하는 패턴입니다. 예매된 좌석은 색과 함께 기호로도 구분하고, 고른 좌석과 금액이 아래 예매 내역에 바로 반영됩니다.",
  tags: [...BASE_TAGS, "Seating chart", "Toggle buttons"],
  loadGuide: () => import("@/entities/pattern/catalog/seat-map/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/seat-map/SeatMapDemo").then((m) => m.SeatMapDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/seat-map/SeatMapThumbnail").then((m) => m.SeatMapThumbnail),
  sources: [
    {
      fileName: "SeatMap.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/seat-map/SeatMap.tsx?raw"),
    },
    {
      fileName: "SeatMapDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/seat-map/SeatMapDemo.tsx?raw"),
    },
  ],
};
