import { normalizeSearchText } from "@/features/search-patterns/model/searchPatterns";
import type { Messages } from "@/shared/i18n/messages";

/** The user flow guides, in the order the index lists them. */
export const GUIDES = [
  { path: "/guides/sneaker-checkout", messages: "shoeGuide" },
  { path: "/guides/running-club-signup", messages: "signupGuide" },
  { path: "/guides/sign-in-code", messages: "codeGuide" },
  { path: "/guides/hotel-booking", messages: "dateGuide" },
  { path: "/guides/send-money", messages: "transferGuide" },
  { path: "/guides/sell-used-item", messages: "uploadGuide" },
  { path: "/guides/library-notifications", messages: "notifyGuide" },
  { path: "/guides/budget-app-start", messages: "startGuide" },
  { path: "/guides/studio-search", messages: "roomGuide" },
  { path: "/guides/playlist-order", messages: "reorderGuide" },
  { path: "/guides/promo-mail-cleanup", messages: "deleteGuide" },
  { path: "/guides/keyboard-search", messages: "listGuide" },
] as const;

export type Guide = (typeof GUIDES)[number];

/**
 * The guides whose name, question or steps hold every word of the search, with spacing and case
 * ignored as in the pattern search. An empty search keeps them all.
 */
export function searchGuides(text: string, messages: Messages): Guide[] {
  const tokens = text.split(/\s+/).map(normalizeSearchText).filter(Boolean);
  return GUIDES.filter((guide) => {
    const copy = messages[guide.messages];
    const fields = [copy.entry, copy.title, ...copy.steps].map(normalizeSearchText);
    return tokens.every((token) => fields.some((field) => field.includes(token)));
  });
}
