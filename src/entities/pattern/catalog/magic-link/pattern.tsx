import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const magicLinkPattern: Pattern = {
  slug: "magic-link",

  name: "Magic Link",
  nameKo: "매직 링크",
  aliases: [
    "이메일 로그인 링크",
    "비밀번호 없는 로그인",
    "원클릭 로그인",
    "email link login",
    "passwordless email",
    "이메일 링크로 바로 로그인",
  ],
  category: "auth",
  summary: "비밀번호 대신 이메일로 보낸 일회용 링크를 눌러 로그인하는 방식",
  description:
    "이메일 주소만 입력하면 유효 시간이 정해진 일회용 로그인 링크를 보내 주는 비밀번호 없는 인증 패턴입니다. 발송 후에는 주소 확인과 오타 수정 경로를 함께 안내합니다.",
  tags: [...BASE_TAGS, "Passwordless", "Email link", "Auth"],
  loadGuide: () => import("@/entities/pattern/catalog/magic-link/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/magic-link/MagicLinkDemo").then((m) => m.MagicLinkDemo),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/magic-link/MagicLinkThumbnail").then(
      (m) => m.MagicLinkThumbnail,
    ),
  sources: [
    {
      fileName: "MagicLink.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/magic-link/MagicLink.tsx?raw"),
    },
    {
      fileName: "MagicLinkDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/magic-link/MagicLinkDemo.tsx?raw"),
    },
  ],
};
