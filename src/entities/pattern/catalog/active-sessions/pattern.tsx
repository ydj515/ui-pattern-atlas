import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const activeSessionsPattern: Pattern = {
  slug: "active-sessions",

  name: "Active Sessions",
  nameKo: "로그인 기기 관리",
  aliases: [
    "세션 관리",
    "기기 목록",
    "원격 로그아웃",
    "device management",
    "logged-in devices",
    "다른 기기 로그아웃",
  ],
  category: "auth",
  summary: "계정에 로그인된 기기 목록을 확인하고 낯선 기기를 원격 로그아웃하는 화면",
  description:
    "현재 사용 중인 기기와 다른 기기의 접속 위치·최근 활동 시각을 보여 주고, 개별 기기 또는 현재 기기를 제외한 모든 기기를 원격으로 로그아웃하는 보안 관리 패턴입니다.",
  tags: [...BASE_TAGS, "Security", "Sessions", "Remote sign-out"],
  loadGuide: () => import("@/entities/pattern/catalog/active-sessions/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/active-sessions/ActiveSessionsDemo").then(
      (m) => m.ActiveSessionsDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/active-sessions/ActiveSessionsThumbnail").then(
      (m) => m.ActiveSessionsThumbnail,
    ),
  sources: [
    {
      fileName: "ActiveSessions.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/active-sessions/ActiveSessions.tsx?raw"),
    },
    {
      fileName: "ActiveSessionsDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/active-sessions/ActiveSessionsDemo.tsx?raw"),
    },
  ],
};
