import { describe, expect, it } from "vitest";

import { PATTERNS } from "@/entities/pattern/catalog";
import { isPatternCategoryId } from "@/entities/pattern/model/category";
import { loadCatalogText, localizedPatterns } from "@/entities/pattern/i18n/catalogText";

import { SEARCH_ALIASES } from "@/features/search-patterns/model/searchAliases";
import { SEARCH_DOMAINS } from "@/features/search-patterns/model/searchDomains";
import {
  patternMatchHint,
  searchPartialPatterns,
  searchPatterns,
} from "@/features/search-patterns/model/searchPatterns";
import { normalizeSearchText } from "@/shared/lib/searchText";

function slugsFor(
  text: string,
  category: Parameters<typeof searchPatterns>[1]["category"] = "all",
) {
  return searchPatterns(PATTERNS, { text, category }).map((pattern) => pattern.slug);
}

describe("normalizeSearchText", () => {
  it("ignores case, whitespace, hyphens, underscores, middle dots and apostrophes", () => {
    expect(normalizeSearchText(" Bottom-Sheet ")).toBe("bottomsheet");
    expect(normalizeSearchText("바텀 시트")).toBe(normalizeSearchText("바텀시트"));
    expect(normalizeSearchText("empty_state")).toBe("emptystate");
    expect(normalizeSearchText("반품·교환")).toBe("반품교환");
    expect(normalizeSearchText("What's New")).toBe("whatsnew");
    expect(normalizeSearchText("Hick’s Law")).toBe("hickslaw");
  });
});

describe("searchPatterns", () => {
  it("returns every pattern in catalog order for an empty query", () => {
    expect(slugsFor("   ")).toEqual(PATTERNS.map((pattern) => pattern.slug));
  });

  it("matches English and Korean names", () => {
    expect(slugsFor("modal")[0]).toBe("modal-dialog");
    expect(slugsFor("모달")[0]).toBe("modal-dialog");
    expect(slugsFor("토스트")[0]).toBe("toast");
  });

  it("matches aliases people actually type", () => {
    expect(slugsFor("확인 창")).toContain("modal-dialog");
    expect(slugsFor("스낵바")[0]).toBe("snackbar");
    expect(slugsFor("토글").slice(0, 2)).toEqual(
      expect.arrayContaining(["switch", "toggle-button"]),
    );
  });

  it.each([
    ["오른쪽에서 열리는 패널", "drawer"],
    ["끝까지 내리면", "infinite-scroll"],
    ["저장 안 하고 나가면", "unsaved-changes"],
    ["hint 마우스를 올리면", "tooltip"],
  ])("finds %s on the Korean page", (query, slug) => {
    expect(slugsFor(query)[0]).toBe(slug);
  });

  it.each([
    ["slide-out panel", "drawer"],
    ["gray placeholders", "skeleton"],
    ["under the field", "inline-validation"],
    ["bring back an item", "undo"],
  ])("finds %s on Korean and English pages", async (text, slug) => {
    await loadCatalogText("en");
    for (const locale of ["ko", "en"] as const) {
      expect(searchPatterns(localizedPatterns(locale), { text, category: "all" })[0]?.slug).toBe(
        slug,
      );
    }
  });

  it("ranks the pattern whose slug is typed first, for every pattern on both pages", async () => {
    await loadCatalogText("en");
    for (const locale of ["ko", "en"] as const) {
      const patterns = localizedPatterns(locale);
      const misses = PATTERNS.filter(
        ({ slug }) => searchPatterns(patterns, { text: slug, category: "all" })[0]?.slug !== slug,
      ).map(({ slug }) => slug);
      expect(misses, locale).toEqual([]);
    }
  }, 30_000);

  it("finds slugs that no name or alias spells, and ranks an exact slug above a same-named alias", () => {
    expect(slugsFor("before-after-slider")[0]).toBe("before-after-slider");
    expect(slugsFor("two-by-two-matrix")[0]).toBe("two-by-two-matrix");
    expect(slugsFor("popup")[0]).toBe("popup");
    expect(slugsFor("stepper")[0]).toBe("stepper");
    // Part of a slug still matches, as part of a name does.
    expect(slugsFor("two-by-two")).toContain("two-by-two-matrix");
  });

  it("matches a multi-word name typed with or without spaces", () => {
    expect(slugsFor("modal dialog")[0]).toBe("modal-dialog");
    expect(slugsFor("emptystate")[0]).toBe("empty-state");
    expect(slugsFor("segmented control")[0]).toBe("segmented-control");
  });

  it("ranks name matches above description matches", () => {
    const results = slugsFor("tabs");
    expect(results[0]).toBe("tabs");
  });

  it("requires every token to match when the phrase does not", () => {
    expect(slugsFor("modal zzzz")).toEqual([]);
    expect(slugsFor("modal zzzzs")).toEqual([]);
    expect(slugsFor("필터 없는단어하기")).toEqual([]);
  });

  it.each([
    ["파일 업로드", "file-upload"],
    ["시간 선택", "time-picker"],
    ["범위 슬라이더", "range-slider"],
    ["햄버거 메뉴", "mobile-menu"],
    ["Bento Grid", "bento-grid"],
    ["Calendar Heatmap", "calendar-heatmap"],
    ["표", "data-table"],
    ["table", "data-table"],
    ["컨펌", "confirmation-dialog"],
    ["tree", "tree-view"],
    ["필터", "search-filters"],
    ["달력", "calendar"],
    ["세션 만료", "session-timeout"],
    ["방금 전", "relative-time"],
    ["red dot", "notification-dot"],
  ])("ranks exact name and alias match %s first (%s)", (query, expectedSlug) => {
    expect(slugsFor(query)[0]).toBe(expectedSlug);
  });

  it.each([
    ["열 고정", "column-pinning"],
    ["틀 고정", "column-pinning"],
    ["틀고정", "column-pinning"],
    ["엑셀 틀고정", "column-pinning"],
    ["열 고정하기", "column-pinning"],
    ["freeze panes", "column-pinning"],
    ["pin column", "column-pinning"],
    ["frozen columns", "column-pinning"],
    ["열 숨기기", "column-chooser"],
    ["열 숨김", "column-chooser"],
    ["컬럼 숨기기", "column-chooser"],
    ["표 열 숨기기", "column-chooser"],
    ["show hide columns", "column-chooser"],
    ["toggle columns", "column-chooser"],
    ["필터 저장", "saved-views"],
    ["필터 저장하기", "saved-views"],
    ["필터 즐겨찾기", "saved-views"],
    ["저장된 뷰", "saved-views"],
    ["filter presets", "saved-views"],
    ["custom view", "saved-views"],
    ["PDF 미리보기", "attachment-preview"],
    ["PDF 뷰어", "attachment-preview"],
    ["첨부파일 미리보기", "attachment-preview"],
    ["문서 뷰어", "attachment-preview"],
    ["pdf preview", "attachment-preview"],
    ["pdf viewer", "attachment-preview"],
    ["열 순서 바꾸기", "data-table"],
    ["컬럼 순서 바꾸기", "data-table"],
    ["열 드래그", "data-table"],
    ["drag columns", "data-table"],
    ["표 아코디언", "expandable-row"],
    ["엑셀 채우기", "fill-handle"],
    ["엑셀 다운로드", "export"],
    ["변경 이력", "activity-feed"],
    ["Cmd+K", "command-palette"],
    ["비밀번호 눈 아이콘", "password-field"],
    ["유튜브 배속", "playback-speed"],
    ["PIP 플레이어", "mini-player"],
    ["카톡 숫자 1", "unread-count"],
    ["은행 보안 키패드", "secure-keypad"],
    ["출석체크", "attendance-check"],
    ["복권 긁기", "scratch-card"],
    ["AI 답변 재생성", "regenerate-response"],
    ["구독 잠깐 멈추기", "pause-subscription"],
    ["반품교환", "return-exchange"],
    ["필수선택", "required-mark"],
    ["whats new", "whats-new"],
    ["hicks law", "hicks-law"],
    ["modals", "modal-dialog"],
    ["tooltips", "tooltip"],
    ["sticky headers", "sticky-header"],
    ["dropdown menus", "dropdown-menu"],
    ["switches", "switch"],
  ])("finds %s as the top result on Korean and English pages", async (query, expectedSlug) => {
    await loadCatalogText("en");
    for (const locale of ["ko", "en"] as const) {
      expect(
        searchPatterns(localizedPatterns(locale), { text: query, category: "all" })[0]?.slug,
        `${locale}: ${query}`,
      ).toBe(expectedSlug);
    }
  });

  it("filters by category before matching text", () => {
    expect(slugsFor("", "navigation")).toEqual(
      PATTERNS.filter((pattern) => pattern.category === "navigation").map(
        (pattern) => pattern.slug,
      ),
    );
    expect(slugsFor("모달", "feedback")).not.toContain("modal-dialog");
  });

  it("returns nothing when no field matches", () => {
    expect(slugsFor("존재하지않는패턴")).toEqual([]);
  });

  it("finds UX laws by their service example names and scenes", () => {
    expect(slugsFor("구글")[0]).toBe("hicks-law");
    expect(slugsFor("검색창 하나")).toContain("hicks-law");
    expect(slugsFor("유튜브")[0]).toBe("fitts-law");
    expect(slugsFor("10초 이동")).toContain("fitts-law");
    expect(slugsFor("인스타그램 릴스")[0]).toBe("jakobs-law");
    expect(slugsFor("스포티파이")[0]).toBe("von-restorff-effect");
    expect(slugsFor("듀오링고")[0]).toBe("peak-end-rule");
    expect(slugsFor("링크드인")[0]).toBe("zeigarnik-effect");
    expect(slugsFor("넷플릭스")[0]).toBe("choice-overload");
    expect(slugsFor("애플")[0]).toBe("progressive-disclosure");
  });

  it("finds patterns by natural-language UI decision queries", () => {
    expect(slugsFor("버튼 눈에 띄게")).toContain("von-restorff-effect");
    expect(slugsFor("고급 옵션 펼치기")).toEqual(
      expect.arrayContaining(["progressive-disclosure", "disclosure"]),
    );
    expect(slugsFor("나란히 놓인 버튼")).toContain("button");
    expect(slugsFor("똑같이 강조하지 않기")).toContain("button");
    expect(slugsFor("아직 쓸 일 없는 옵션 숨기기")).toContain("progressive-disclosure");
    expect(slugsFor("안 쓰는 옵션 숨기기")).toEqual(
      expect.arrayContaining(["progressive-disclosure", "disabled-button"]),
    );
  });

  it("keeps SEARCH_ALIASES aligned with real pattern slugs and non-empty terms", () => {
    const validSlugs = new Set(PATTERNS.map((pattern) => pattern.slug));
    for (const [slug, aliases] of Object.entries(SEARCH_ALIASES)) {
      expect(validSlugs.has(slug), `unknown slug in SEARCH_ALIASES: ${slug}`).toBe(true);
      expect(aliases.length, slug).toBeGreaterThan(0);
      for (const alias of aliases) {
        expect(alias.trim(), slug).not.toBe("");
      }
    }
  });

  it.each([
    ["드롭존", "file-upload"],
    ["드랍존", "file-upload"],
    ["드랍다운", "dropdown-menu"],
    ["카루셀", "carousel"],
    ["케러셀", "carousel"],
    ["스켈레턴", "skeleton"],
    ["스넥바", "snackbar"],
    ["바텀쉬트", "bottom-sheet"],
    ["알럿", "alert-dialog"],
    ["컨펌창", "confirmation-dialog"],
    ["드로워", "drawer"],
    ["브레드크럼브", "breadcrumb"],
    ["인피니트스크롤", "infinite-scroll"],
    ["오토컴플릿", "combobox"],
    ["팹", "fab"],
    ["다크모드", "theme-switcher"],
    ["글라스모피즘", "glassmorphism"],
    ["스큐모피즘", "skeuomorphism"],
    ["매이슨리", "masonry-grid"],
    ["엔빵", "split-bill"],
    ["셰브론", "chevron"],
  ])("finds %s via Korean loanword and practical aliases", async (query, expectedSlug) => {
    expect(slugsFor(query)).toContain(expectedSlug);
    await loadCatalogText("en");
    expect(
      searchPatterns(localizedPatterns("en"), { text: query, category: "all" }).map(
        (pattern) => pattern.slug,
      ),
    ).toContain(expectedSlug);
  });

  it("keeps SEARCH_DOMAINS aligned with real categories, slugs and non-empty terms", () => {
    const validSlugs = new Set(PATTERNS.map((pattern) => pattern.slug));
    for (const domain of SEARCH_DOMAINS) {
      expect(domain.terms.length, domain.id).toBeGreaterThan(0);
      for (const term of domain.terms) {
        expect(term.trim(), domain.id).not.toBe("");
      }
      for (const category of domain.categories ?? []) {
        expect(isPatternCategoryId(category), `${domain.id}: ${category}`).toBe(true);
      }
      for (const slug of [...(domain.coreSlugs ?? []), ...(domain.slugs ?? [])]) {
        expect(validSlugs.has(slug), `${domain.id}: unknown slug ${slug}`).toBe(true);
      }
    }
  });

  it.each([
    ["어드민", ["dashboard-layout", "data-table", "column-pinning", "saved-views"]],
    ["백오피스", ["dashboard-layout", "data-table", "column-chooser", "bulk-actions"]],
    ["SaaS", ["dashboard-layout", "data-table", "pricing-plan-comparison"]],
    ["이커머스", ["cart", "checkout-summary", "discount-badge", "product-variant-selector"]],
    ["쇼핑몰", ["cart", "coupon-claim", "order-tracking", "wishlist-bookmark"]],
    ["핀테크", ["pin-pad", "secure-keypad", "transfer-amount", "transaction-history"]],
    ["뱅킹", ["secure-keypad", "recipient-account", "transaction-history"]],
    ["AI", ["inline-ai", "chat-interface", "streaming-text", "agent-steps"]],
    ["LLM", ["model-picker", "chat-interface", "streaming-text", "prompt-input"]],
    ["메신저", ["chat-interface", "message-grouping", "unread-count", "message-reply"]],
    ["SNS", ["like-button", "comment-thread", "stories", "repost"]],
    ["커뮤니티", ["comment-thread", "mention", "follow", "emoji-reaction"]],
    ["여행", ["stay-search-bar", "fare-calendar", "stay-availability", "seat-map"]],
    ["티켓", ["seat-map", "waitlist", "booking-confirmation"]],
    ["OTT", ["video-controls", "mini-player", "playback-speed", "autoplay-next"]],
    ["모바일 앱", ["bottom-sheet", "bottom-tab-bar", "pull-to-refresh", "safe-area"]],
    ["게이미피케이션", ["attendance-check", "prize-wheel", "scratch-card", "streak"]],
    ["협업", ["edit-conflict", "version-history", "presence", "kanban-board"]],
    ["데이터 분석", ["dashboard-layout", "funnel-analysis", "bar-chart", "data-table"]],
    ["구독", ["pricing-plan-comparison", "subscription-cancellation", "pause-subscription"]],
    ["ecommerce", ["cart", "checkout-summary", "discount-badge"]],
    ["backoffice", ["dashboard-layout", "data-table", "saved-views"]],
    ["fintech", ["pin-pad", "secure-keypad", "transfer-amount"]],
    ["gamification", ["attendance-check", "prize-wheel", "leaderboard"]],
  ])(
    "surfaces core patterns for domain query %s on Korean and English pages",
    async (query, expectedSlugs) => {
      await loadCatalogText("en");
      for (const locale of ["ko", "en"] as const) {
        const slugs = searchPatterns(localizedPatterns(locale), {
          text: query,
          category: "all",
        }).map((pattern) => pattern.slug);
        expect(slugs, `${locale}: ${query}`).toEqual(expect.arrayContaining(expectedSlugs));
      }
    },
  );

  it.each([
    ["어드민 표", ["data-table", "column-pinning", "column-chooser"]],
    ["어드민 필터", ["search-filters", "saved-views", "rule-builder"]],
    ["이커머스 필터", ["search-filters", "filter-chip", "range-slider"]],
    ["이커머스 리뷰", ["written-review", "rating-summary", "rating-badge"]],
    ["핀테크 키패드", ["numeric-keypad", "secure-keypad", "pin-pad"]],
    ["OTT 플레이어", ["video-controls", "mini-player", "audio-player"]],
    ["SaaS 구독", ["subscription-cancellation", "pause-subscription", "pricing-plan-comparison"]],
    ["모바일 메뉴", ["mobile-menu", "bottom-sheet", "bottom-tab-bar"]],
    ["여행 달력", ["fare-calendar", "stay-availability", "date-range-picker"]],
  ])("composes domain and UI terms for %s", (query, expectedSlugs) => {
    const slugs = slugsFor(query);
    expect(slugs).toEqual(expect.arrayContaining(expectedSlugs));
  });

  it("prevents short ASCII acronyms from matching unrelated substrings", () => {
    const aiSlugs = slugsFor("AI");
    expect(aiSlugs).toContain("chat-interface");
    expect(aiSlugs).not.toContain("image-trail");
    expect(aiSlugs).not.toContain("navigation-rail");
    expect(aiSlugs.length).toBeLessThan(40);

    expect(slugsFor("OTT")).not.toContain("bottom-sheet");
    expect(slugsFor("LLM")).not.toContain("notification-center");
    expect(slugsFor("OTP")).toEqual(["otp-input", "two-factor-auth"]);
    expect(slugsFor("CTA")).not.toContain("selectable-table");
    expect(slugsFor("TOC")).toEqual(["table-of-contents"]);
    expect(slugsFor("tag")).not.toContain("stagger");

    const darkSlugs = slugsFor("다크 패턴");
    expect(darkSlugs.indexOf("confirmshaming")).toBeLessThan(darkSlugs.indexOf("social-proof"));
  });
});

describe("searchPartialPatterns", () => {
  it("returns nothing for empty, single-token, or completely unmatched queries", () => {
    expect(searchPartialPatterns(PATTERNS, { text: "   ", category: "all" })).toEqual([]);
    expect(searchPartialPatterns(PATTERNS, { text: "모달", category: "all" })).toEqual([]);
    expect(searchPartialPatterns(PATTERNS, { text: "zzzz", category: "all" })).toEqual([]);
    expect(
      searchPartialPatterns(PATTERNS, { text: "없는단어1 없는단어2", category: "all" }),
    ).toEqual([]);
    expect(searchPartialPatterns(PATTERNS, { text: "모달 없는단어", category: "all" }, 0)).toEqual(
      [],
    );
  });

  it("ranks close multi-word partial matches by matched token count and score", () => {
    expect(
      searchPartialPatterns(PATTERNS, { text: "더보기 누르면 로딩", category: "all" }, 6)[0]?.slug,
    ).toBe("load-more");
    expect(
      searchPartialPatterns(PATTERNS, { text: "조건 추가 삭제", category: "all" }, 6)[0]?.slug,
    ).toBe("repeatable-fields");
    const modalFallback = searchPartialPatterns(
      PATTERNS,
      { text: "모달 없는단어", category: "all" },
      3,
    );
    expect(modalFallback).toHaveLength(3);
    expect(modalFallback[0]?.slug).toBe("modal-dialog");
  });
});

describe("patternMatchHint", () => {
  const bySlug = (slug: string, list = PATTERNS) => {
    const pattern = list.find((candidate) => candidate.slug === slug);
    if (!pattern) throw new Error(`Missing pattern: ${slug}`);
    return pattern;
  };

  it("omits the hint when the query is empty or already visible in card text", async () => {
    await loadCatalogText("en");
    const columnPinning = bySlug("column-pinning");
    expect(patternMatchHint(columnPinning, "   ", "ko", [columnPinning.nameKo])).toBeNull();
    expect(
      patternMatchHint(columnPinning, "열 고정", "ko", [
        columnPinning.nameKo,
        columnPinning.name,
        columnPinning.summary,
      ]),
    ).toBeNull();

    const savedViews = bySlug("saved-views");
    expect(
      patternMatchHint(savedViews, "필터 저장", "ko", [
        savedViews.nameKo,
        savedViews.name,
        savedViews.summary,
      ]),
    ).toBeNull();

    const englishModal = bySlug("modal-dialog", localizedPatterns("en"));
    expect(patternMatchHint(englishModal, "modals", "en", [englishModal.name])).toBeNull();
  });

  it("surfaces the matched alias or domain when hidden from visible text", async () => {
    await loadCatalogText("en");
    const columnPinning = bySlug("column-pinning");
    expect(
      patternMatchHint(columnPinning, "틀 고정", "ko", [
        columnPinning.nameKo,
        columnPinning.name,
        columnPinning.summary,
      ]),
    ).toBe("틀 고정");

    const attachmentPreview = bySlug("attachment-preview");
    expect(
      patternMatchHint(attachmentPreview, "PDF 미리보기", "ko", [
        attachmentPreview.nameKo,
        attachmentPreview.name,
        attachmentPreview.summary,
      ]),
    ).toBe("PDF 미리보기");

    const dataTable = bySlug("data-table");
    expect(
      patternMatchHint(dataTable, "어드민", "ko", [
        dataTable.nameKo,
        dataTable.name,
        dataTable.summary,
      ]),
    ).toBe("어드민");

    const compoundHint = patternMatchHint(dataTable, "어드민 표", "ko", [
      dataTable.nameKo,
      dataTable.name,
      dataTable.summary,
    ]);
    expect(compoundHint).toContain("어드민");
    expect(compoundHint).toContain("표");

    const englishColumnPinning = bySlug("column-pinning", localizedPatterns("en"));
    expect(
      patternMatchHint(englishColumnPinning, "freeze panes", "en", [
        englishColumnPinning.name,
        englishColumnPinning.summary,
      ]),
    ).toBe("freeze panes");
  });
});
