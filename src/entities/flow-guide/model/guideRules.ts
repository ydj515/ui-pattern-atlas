import { defineGuideRules } from "@/entities/flow-guide/model/rules";

/**
 * The recommendation table of each user flow guide, keyed like its copy in `messages.ts`.
 * `choose` names a method label in that copy, `reason` and `note` its texts; the guide page shows
 * them, and the tests check that every combination of conditions gets a recommendation.
 */
export const GUIDE_RULES = {
  shoeGuide: defineGuideRules({
    facts: { count: [4, 12], variedDates: [false, true], soldOut: [false, true] },
    methods: ["buttons", "list"],
    rules: [
      { when: { variedDates: true }, choose: "list", reason: "dateReason" },
      { when: { count: 12 }, choose: "buttons", reason: "manyReason" },
      { when: {}, choose: "buttons", reason: "fewReason" },
    ],
    notes: [{ when: { soldOut: true }, note: "stockNote" }],
    related: [
      "product-variant-selector",
      "select",
      "low-stock-indicator",
      "number-stepper",
      "wishlist-bookmark",
      "cart",
      "checkout-summary",
      "payment-method",
      "image-gallery",
      "image-magnifier",
      "minimap",
    ],
  }),
  signupGuide: defineGuideRules({
    facts: { rule: ["simple", "strict"], taken: [false, true], reader: [false, true] },
    methods: ["typing", "blur", "submit"],
    rules: [
      { when: { reader: true }, choose: "submit", reason: "reader" },
      { when: { rule: "strict" }, choose: "typing", reason: "strict" },
      { when: { taken: true }, choose: "blur", reason: "taken" },
      { when: {}, choose: "blur", reason: "plain" },
    ],
    notes: [{ when: { rule: "strict", reader: true }, note: "ruleNote" }],
    related: [
      "signup-form",
      "inline-validation",
      "error-summary",
      "password-field",
      "helper-text",
      "checkbox",
      "login-form",
      "welcome-screen",
    ],
  }),
  codeGuide: defineGuideRules({
    facts: { device: ["phone", "laptop", "shared"], reader: [false, true] },
    methods: ["boxes", "single", "link"],
    rules: [
      { when: { reader: true }, choose: "single", reason: "reader" },
      { when: { device: "phone" }, choose: "single", reason: "phone" },
      { when: { device: "laptop" }, choose: "link", reason: "laptop" },
      { when: { device: "shared" }, choose: "boxes", reason: "shared" },
    ],
    related: ["otp-input", "phone-verification", "magic-link", "text-field", "toast"],
  }),
  dateGuide: defineGuideRules({
    facts: {
      timing: ["soon", "later"],
      variedPrices: [false, true],
      soldOut: [false, true],
      minNights: [false, true],
    },
    methods: ["calendar", "chips", "typed"],
    rules: [
      { when: { variedPrices: true }, choose: "calendar", reason: "prices" },
      { when: { timing: "later" }, choose: "calendar", reason: "later" },
      { when: {}, choose: "chips", reason: "soon" },
    ],
    notes: [
      { when: { soldOut: true }, note: "soldOutNote" },
      { when: { minNights: true }, note: "minNightsNote" },
    ],
    related: [
      "date-range-picker",
      "calendar",
      "quick-date-chips",
      "date-input",
      "popover",
      "inline-validation",
      "number-stepper",
      "wishlist-bookmark",
      "toast",
    ],
  }),
  transferGuide: defineGuideRules({
    facts: { request: ["dues", "dinner", "rent"] },
    methods: ["preset", "add", "keypad"],
    rules: [
      { when: { request: "dues" }, choose: "preset", reason: "dues" },
      { when: { request: "dinner" }, choose: "keypad", reason: "dinner" },
      { when: { request: "rent" }, choose: "add", reason: "rent" },
    ],
    notes: [
      { when: { request: "dues" }, note: "note" },
      { when: { request: "rent" }, note: "note" },
    ],
    related: ["transfer-amount", "numeric-keypad", "button-group", "helper-text", "toast"],
  }),
  uploadGuide: defineGuideRules({
    facts: { network: ["fast", "slow", "unstable"] },
    methods: ["submit", "instant", "background"],
    rules: [
      { when: { network: "fast" }, choose: "submit", reason: "fast" },
      { when: { network: "slow" }, choose: "background", reason: "slow" },
      { when: { network: "unstable" }, choose: "instant", reason: "unstable" },
    ],
    related: ["file-upload", "attachment-preview", "upload-queue", "progress-bar", "toast"],
  }),
  notifyGuide: defineGuideRules({
    facts: { slow: [false, true], field: [false, true] },
    methods: ["instant", "button", "confirm"],
    rules: [
      { when: { field: true }, choose: "confirm", reason: "field" },
      { when: { slow: true }, choose: "button", reason: "slow" },
      { when: {}, choose: "instant", reason: "plain" },
    ],
    related: [
      "notification-settings",
      "switch",
      "autosave-indicator",
      "loading-button",
      "unsaved-changes",
      "toast",
    ],
  }),
  startGuide: defineGuideRules({
    facts: { user: ["new", "ad", "switcher", "returning"] },
    methods: ["slides", "tour", "checklist", "empty"],
    rules: [
      { when: { user: "new" }, choose: "checklist", reason: "new" },
      { when: { user: "ad" }, choose: "slides", reason: "ad" },
      { when: { user: "switcher" }, choose: "empty", reason: "switcher" },
      { when: { user: "returning" }, choose: "tour", reason: "returning" },
    ],
    related: [
      "onboarding-carousel",
      "page-indicator",
      "product-tour",
      "coach-mark",
      "setup-checklist",
      "empty-state",
    ],
  }),
  roomGuide: defineGuideRules({
    facts: { slow: [false, true], few: [false, true], pick: ["terms", "place"] },
    methods: ["instant", "apply", "preview"],
    rules: [
      { when: { slow: true, few: true }, choose: "preview", reason: "slowFew" },
      { when: { slow: true }, choose: "apply", reason: "slow" },
      { when: {}, choose: "instant", reason: "plain" },
    ],
    also: [
      { when: { pick: "terms" }, choose: "list", reason: "terms" },
      { when: { pick: "place" }, choose: "map", reason: "place" },
    ],
    related: [
      "search-filters",
      "filter-chip",
      "segmented-control",
      "no-filter-results",
      "skeleton",
      "card",
      "map-marker-clustering",
    ],
  }),
  reorderGuide: defineGuideRules({
    facts: { size: ["short", "long"], keyboard: [false, true] },
    methods: ["drag", "buttons", "menu"],
    rules: [
      { when: { size: "long" }, choose: "menu", reason: "long" },
      { when: { keyboard: true }, choose: "buttons", reason: "keyboard" },
      { when: {}, choose: "drag", reason: "short" },
    ],
    related: ["sortable-list", "drag-and-drop", "grip", "dropdown-menu", "toast"],
  }),
  deleteGuide: defineGuideRules({
    facts: { amount: ["one", "all"], noTrash: [false, true], starred: [false, true] },
    methods: ["none", "undo", "dialog"],
    rules: [
      // A starred mail is only swept in when all the promos are selected.
      { when: { amount: "all", starred: true }, choose: "dialog", reason: "starred" },
      { when: { noTrash: true }, choose: "dialog", reason: "noTrash" },
      { when: {}, choose: "undo", reason: "undo" },
    ],
    notes: [{ when: { amount: "one" }, note: "oneNote" }],
    related: ["undo", "confirmation-dialog", "trash", "bulk-actions", "checkbox", "toast"],
  }),
  listGuide: defineGuideRules({
    facts: {
      count: ["few", "many"],
      footer: [false, true],
      revisit: [false, true],
      pick: ["compare", "look", "scan"],
    },
    methods: ["pages", "more", "infinite"],
    rules: [
      { when: { revisit: true }, choose: "pages", reason: "revisit" },
      { when: { footer: true }, choose: "more", reason: "footer" },
      { when: { count: "many" }, choose: "infinite", reason: "browse" },
      { when: {}, choose: "more", reason: "few" },
    ],
    notes: [{ when: { revisit: true }, note: "revisitNote" }],
    also: [
      { when: { pick: "compare" }, choose: "list", reason: "compare" },
      { when: { pick: "look" }, choose: "grid", reason: "look" },
      { when: { pick: "scan" }, choose: "dense", reason: "scan" },
    ],
    related: [
      "pagination",
      "load-more",
      "infinite-scroll",
      "footer",
      "history-back",
      "toast",
      "grid-list-toggle",
    ],
  }),
} as const;

export type GuideKey = keyof typeof GUIDE_RULES;
