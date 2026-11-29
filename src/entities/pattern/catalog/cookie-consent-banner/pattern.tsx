import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const cookieConsentBannerPattern: Pattern = {
  slug: "cookie-consent-banner",

  name: "Cookie Consent Banner",
  nameKo: "쿠키 동의 배너",
  aliases: [
    "쿠키 배너",
    "쿠키 설정",
    "개인정보 쿠키 동의",
    "cookie banner",
    "GDPR consent",
    "필수만 허용 모두 허용 쿠키 창",
  ],
  category: "settings",
  summary: "필수만 허용·모두 허용·항목별 설정을 공정하게 제공하는 쿠키 동의 배너",
  description:
    "분석·맞춤 추천 같은 비필수 쿠키를 사용하기 전에 사용자 동의를 받는 배너입니다. 거절(필수만 허용)과 수락(모두 허용)을 같은 단계에 나란히 두고 항목별 세부 설정도 열어 둡니다.",
  tags: [...BASE_TAGS, "Privacy", "GDPR", "Consent"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/cookie-consent-banner/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/cookie-consent-banner/CookieConsentBannerDemo").then(
      (m) => m.CookieConsentBannerDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/cookie-consent-banner/CookieConsentBannerThumbnail").then(
      (m) => m.CookieConsentBannerThumbnail,
    ),
  sources: [
    {
      fileName: "CookieConsentBanner.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/cookie-consent-banner/CookieConsentBanner.tsx?raw"),
    },
    {
      fileName: "CookieConsentBannerDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/cookie-consent-banner/CookieConsentBannerDemo.tsx?raw"),
    },
  ],
};
