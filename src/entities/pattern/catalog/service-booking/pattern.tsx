import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const serviceBookingPattern: Pattern = {
  slug: "service-booking",
  name: "Service Booking",
  nameKo: "서비스·담당자·시간 예약",
  aliases: [
    "예약",
    "시술 예약",
    "담당자 선택",
    "예약 시간",
    "service booking",
    "appointment booking",
    "staff and time booking",
  ],
  category: "checkout",
  summary: "서비스를 바꿔도 맞는 담당자·시간은 유지하고 안 맞는 것만 풀기",
  description:
    "서비스, 담당자, 시작 시간을 차례로 고르는 예약 화면에서 세 선택이 서로 영향을 주는 패턴입니다. 서비스를 바꾸면 여전히 맞는 담당자와 시간은 그대로 두고, 맞지 않게 된 것만 풀어 이유와 다음 가능한 시간을 알려 줍니다.",
  tags: [...BASE_TAGS, "Appointments", "Dependent fields"],
  loadGuide: () => import("@/entities/pattern/catalog/service-booking/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/service-booking/ServiceBookingDemo").then(
      (m) => m.ServiceBookingDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/service-booking/ServiceBookingThumbnail").then(
      (m) => m.ServiceBookingThumbnail,
    ),
  sources: [
    {
      fileName: "ServiceBooking.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/service-booking/ServiceBooking.tsx?raw"),
    },
    {
      fileName: "ServiceBookingDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/service-booking/ServiceBookingDemo.tsx?raw"),
    },
  ],
};
