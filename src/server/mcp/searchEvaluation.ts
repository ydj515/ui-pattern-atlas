/**
 * Queries people and models send to search_patterns, with the patterns a good answer has in its
 * top three. `searchEvaluation.test.ts` reports the hit rate per category and fails when a case
 * marked `regression` misses, so ranking changes are judged on the whole set, not one query.
 *
 * Categories:
 * - sentence: a problem as a user writes it, without pattern names.
 * - keywords: the same problem cut down to a few words, as audit_page asks models to do.
 * - name: a pattern's name or alias, which must keep working for existing users.
 * - vague: a request with nothing to search for; a good answer says so with a `hint`.
 */
export interface SearchCase {
  readonly query: string;
  readonly category: "sentence" | "keywords" | "name" | "vague";
  readonly language: "ko" | "en";
  readonly kind?: "component" | "concept" | "all";
  /** Any of these in the top three is a hit. Empty for vague requests. */
  readonly expected: readonly string[];
  /** Only the first result counts. */
  readonly first?: boolean;
  /** Must hit; the test fails otherwise. */
  readonly regression?: boolean;
}

/** Patterns that show something is loading; any of them answers "is it stuck?". */
const LOADING = [
  "skeleton",
  "spinner",
  "progress-bar",
  "delayed-spinner",
  "top-loading-bar",
  "loading-overlay",
];

export const SEARCH_CASES: readonly SearchCase[] = [
  // A problem as the user writes it.
  {
    query: "모바일에서 문의 버튼이 입력창을 가려",
    category: "sentence",
    language: "ko",
    expected: ["sticky-action-bar", "text-field"],
    first: true,
    regression: true,
  },
  {
    query: "키보드가 열릴 때 버튼이 가려",
    category: "sentence",
    language: "ko",
    expected: ["sticky-action-bar"],
    regression: true,
  },
  // The problem #86 starts from, and the same in English.
  {
    query: "회원가입 화면에 입력할 내용이 너무 많아서 중간에 이탈해요",
    category: "sentence",
    language: "ko",
    kind: "all",
    expected: ["multi-step-form", "progressive-disclosure"],
    regression: true,
  },
  {
    query: "Too many fields on the sign-up form, so people quit halfway",
    category: "sentence",
    language: "en",
    kind: "all",
    expected: ["multi-step-form", "progressive-disclosure"],
    regression: true,
  },
  {
    query: "선택지를 줄이고 싶어",
    category: "sentence",
    language: "ko",
    kind: "all",
    expected: ["hicks-law"],
    regression: true,
  },
  {
    query: "검색 결과가 없을 때 뭘 보여줘야 할지 모르겠어",
    category: "sentence",
    language: "ko",
    expected: ["no-results", "no-filter-results"],
  },
  {
    query: "파일을 여러 개 올리는데 진행 상황을 알 수 없어",
    category: "sentence",
    language: "ko",
    expected: ["upload-queue"],
  },
  {
    query: "삭제 버튼을 실수로 눌러서 데이터가 날아가",
    category: "sentence",
    language: "ko",
    expected: ["confirmation-dialog", "undo", "hold-to-confirm", "type-to-confirm"],
  },
  {
    query: "폼을 제출하면 어느 칸이 틀렸는지 몰라",
    category: "sentence",
    language: "ko",
    expected: ["inline-validation", "error-summary"],
  },
  {
    query: "로딩이 길어서 사용자가 멈춘 줄 알아",
    category: "sentence",
    language: "ko",
    expected: LOADING,
  },
  {
    query: "비밀번호를 맞게 입력했는지 확인하고 싶어",
    category: "sentence",
    language: "ko",
    expected: ["password-field"],
  },
  {
    query: "예약 시간을 바꾸고 싶어",
    category: "sentence",
    language: "ko",
    expected: ["reschedule"],
  },
  {
    query: "the sticky button covers the input when the keyboard opens",
    category: "sentence",
    language: "en",
    expected: ["sticky-action-bar"],
  },
  {
    query: "too many options confuse users",
    category: "sentence",
    language: "en",
    kind: "all",
    expected: ["hicks-law", "choice-overload"],
  },
  {
    query: "people delete things by accident",
    category: "sentence",
    language: "en",
    expected: ["confirmation-dialog", "undo", "hold-to-confirm", "type-to-confirm"],
  },
  {
    query: "users think the page froze while it loads",
    category: "sentence",
    language: "en",
    expected: LOADING,
  },

  // The problem as a few keywords.
  {
    query: "문의 폼 하단 버튼 가림",
    category: "keywords",
    language: "ko",
    expected: ["sticky-action-bar", "text-field"],
  },
  {
    query: "하단 고정 버튼 키보드",
    category: "keywords",
    language: "ko",
    expected: ["sticky-action-bar"],
  },
  {
    query: "검색 결과 없음",
    category: "keywords",
    language: "ko",
    expected: ["no-results", "no-filter-results"],
  },
  {
    query: "삭제 확인",
    category: "keywords",
    language: "ko",
    expected: ["confirmation-dialog", "type-to-confirm", "hold-to-confirm"],
  },
  {
    query: "폼 오류 표시",
    category: "keywords",
    language: "ko",
    expected: ["inline-validation", "error-summary"],
  },
  {
    query: "랜딩 페이지 첫 화면",
    category: "keywords",
    language: "ko",
    expected: ["hero-section"],
    first: true,
    regression: true,
  },
  {
    query: "로딩 상태 표시",
    category: "keywords",
    language: "ko",
    expected: LOADING,
  },
  {
    query: "sticky button keyboard overlap",
    category: "keywords",
    language: "en",
    expected: ["sticky-action-bar"],
  },
  {
    query: "form error summary",
    category: "keywords",
    language: "en",
    expected: ["error-summary"],
  },
  {
    query: "empty search results",
    category: "keywords",
    language: "en",
    expected: ["no-results", "no-filter-results"],
  },
  {
    query: "file upload progress",
    category: "keywords",
    language: "en",
    expected: ["upload-queue", "file-upload"],
  },

  // Names and aliases people already search by.
  {
    query: "첫 화면",
    category: "name",
    language: "ko",
    expected: ["hero-section"],
    first: true,
    regression: true,
  },
  {
    query: "관리자 화면",
    category: "name",
    language: "ko",
    expected: ["dashboard-layout"],
    first: true,
    regression: true,
  },
  {
    query: "페이지 번호",
    category: "name",
    language: "ko",
    expected: ["pagination"],
    first: true,
    regression: true,
  },
  { query: "바텀쉬트", category: "name", language: "ko", expected: ["bottom-sheet"], first: true },
  { query: "토스트", category: "name", language: "ko", expected: ["toast"], first: true },
  { query: "드랍존", category: "name", language: "ko", expected: ["file-upload"] },
  {
    query: "date picker",
    category: "name",
    language: "en",
    expected: ["date-picker"],
    first: true,
  },
  {
    query: "infinite scroll",
    category: "name",
    language: "en",
    expected: ["infinite-scroll"],
    first: true,
  },
  {
    query: "힉의 법칙",
    category: "name",
    language: "ko",
    kind: "all",
    expected: ["hicks-law"],
    first: true,
  },
  {
    query: "하단 고정 바",
    category: "name",
    language: "ko",
    expected: ["sticky-action-bar"],
    first: true,
  },

  // Nothing to search for: the answer should ask for something more specific.
  {
    query: "내 홈페이지 개선해줘",
    category: "vague",
    language: "ko",
    expected: [],
    regression: true,
  },
  { query: "좋은 UI 추천해 줘", category: "vague", language: "ko", expected: [] },
  { query: "make my website better", category: "vague", language: "en", expected: [] },
];
