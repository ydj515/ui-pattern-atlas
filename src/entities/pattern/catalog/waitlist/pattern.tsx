import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const waitlistPattern: Pattern = {
  slug: "waitlist",
  name: "Waitlist",
  nameKo: "대기 명단 등록",
  aliases: ["대기 신청", "빈자리 알림", "취소표 알림", "대기 순번", "waitlist", "waiting list"],
  category: "booking",
  summary: "매진된 회차에 대기를 걸고, 순번과 결제 마감 조건을 미리 알리기",
  description:
    "대기 명단 등록은 매진된 회차에 빈자리 알림을 신청하게 하는 화면입니다. 아직 자리가 남은 회차가 있으면 먼저 알려 주고, 신청하면 지금 대기 순번과 알림을 받은 뒤 언제까지 결제해야 하는지 보여 주며, 취소는 한 번에 할 수 있게 합니다.",
  tags: [...BASE_TAGS, "Sold out", "Notifications"],
  loadGuide: () => import("@/entities/pattern/catalog/waitlist/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/waitlist/WaitlistDemo").then((m) => m.WaitlistDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/waitlist/WaitlistThumbnail").then(
      (m) => m.WaitlistThumbnail,
    ),
  sources: [
    {
      fileName: "Waitlist.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/waitlist/Waitlist.tsx?raw"),
    },
    {
      fileName: "WaitlistDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/waitlist/WaitlistDemo.tsx?raw"),
    },
  ],
};
