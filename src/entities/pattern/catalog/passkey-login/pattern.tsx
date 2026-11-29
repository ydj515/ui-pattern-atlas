import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const passkeyLoginPattern: Pattern = {
  slug: "passkey-login",

  name: "Passkey Login",
  nameKo: "패스키 로그인",
  aliases: [
    "생체 인증 로그인",
    "WebAuthn",
    "지문 로그인",
    "biometric login",
    "passwordless passkey",
    "비밀번호 없이 얼굴·지문으로 로그인",
  ],
  category: "auth",
  summary: "비밀번호 대신 기기의 생체 인증과 패스키로 안전하게 로그인하는 화면",
  description:
    "WebAuthn 기반 패스키와 기기 생체 인증으로 비밀번호 입력 없이 로그인하는 패턴입니다. 미지원 기기나 인증 취소 상황을 대비해 비밀번호 대체 경로를 함께 제공합니다.",
  tags: [...BASE_TAGS, "WebAuthn", "Passwordless", "Biometric"],
  loadGuide: () => import("@/entities/pattern/catalog/passkey-login/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/passkey-login/PasskeyLoginDemo").then(
      (m) => m.PasskeyLoginDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/passkey-login/PasskeyLoginThumbnail").then(
      (m) => m.PasskeyLoginThumbnail,
    ),
  sources: [
    {
      fileName: "PasskeyLogin.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/passkey-login/PasskeyLogin.tsx?raw"),
    },
    {
      fileName: "PasskeyLoginDemo.tsx",
      role: "Usage",
      load: () => import("@/entities/pattern/catalog/passkey-login/PasskeyLoginDemo.tsx?raw"),
    },
  ],
};
