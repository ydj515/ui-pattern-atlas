import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const reschedulePattern: Pattern = {
  slug: "reschedule",
  name: "Reschedule",
  nameKo: "예약 변경",
  aliases: ["예약 변경", "일정 변경", "예약 옮기기", "시간 변경", "reschedule", "change booking"],
  category: "booking",
  summary: "새 시간을 확정하기 전까지 기존 예약을 유지하고, 요금 차이를 미리 보여 주기",
  description:
    "예약 변경은 이미 잡은 예약을 다른 날짜·시간으로 옮기는 화면입니다. 지금 예약을 위에 계속 보여 주고 새 시간을 확정하기 전까지 그대로 유지하며, 바뀌는 시간과 주말 요금 같은 차이를 버튼 앞에서 한 줄로 알립니다.",
  tags: [...BASE_TAGS, "Appointments", "Change flows"],
  loadGuide: () => import("@/entities/pattern/catalog/reschedule/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/reschedule/RescheduleDemo").then((m) => m.RescheduleDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/reschedule/RescheduleThumbnail").then(
      (m) => m.RescheduleThumbnail,
    ),
  sources: [
    {
      fileName: "Reschedule.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/reschedule/Reschedule.tsx?raw"),
    },
    {
      fileName: "RescheduleDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/reschedule/RescheduleDemo.tsx?raw"),
    },
  ],
};
