/** The page-planning prompt: from a page description to a layout with a pattern per region. */
export const PLAN_PAGE_PROMPT = {
  name: "plan_page",
  title: "Plan a page with UI patterns",
  description:
    "Turns a description of a page into a page skeleton and a top-to-bottom list of regions, " +
    "picks a UI pattern for each with the reason and the rejected alternative, and says how the " +
    "page changes between a phone and a wide screen.",
  // No arguments: Claude Code (checked with 2.1.332) passes only the first word after the
  // slash command to a prompt argument, so the description is read from the conversation.
  arguments: [],
} as const;

/**
 * The planning steps and the answer format, shared by the plan_page prompt and the plan_page
 * tool so clients without prompt support get the same text. A `page` value is quoted;
 * otherwise the description is whatever the user writes with or after the command.
 */
export function planPageText(page?: string): string {
  const subject = page
    ? `Page:\n${page}`
    : "Page: the one the user describes in this conversation, including any text they typed " +
      "after this command. If they have not described it yet, ask what the page is for, who " +
      "uses it and what it must show or let people do, then continue.";
  const text = `Plan this page with the UI Pattern Atlas tools.

${subject}

Steps:
1. Choose the page skeleton first. Call list_topics with topic "layout", then get_pattern on the two or three layouts that could fit (for example sidebar layout, split view, dashboard layout, card grid, sticky header or bottom fixed button). Pick one, or a single column when none fits, and decide how it changes between a phone and a wide screen.
2. Split the page into regions in the order a user meets them (e.g. header, filters, list, detail, primary action, feedback), placed in that skeleton. Name the job each region does.
3. If the page as a whole matches a situation (checkout, booking, onboarding, sign-in, settings, empty or error states…), call list_topics with section "situations" and read that topic's patterns first.
4. Call list_guides. When the page or a region matches a guide's situation (picking a size, choosing dates, confirming a delete, loading more results…), call get_guide, decide which of its conditions this page has, and take the method of the first rule they match as that region's starting point, with the guide's notes.
5. For each region, call search_patterns with a few words for its job (language "ko" for a Korean description, "en" otherwise), then get_pattern on the two or three best candidates.
6. Choose one pattern per region. Reject a candidate when its whenNotToUse matches the page. When two candidates look interchangeable, find the pair with list_comparisons and read it with get_comparison: its deciding question settles which one this page needs.
7. Do not invent patterns. If nothing in the catalog fits a region, say so and describe plain markup instead.

Answer in the language the page description is written in, with:
- The skeleton: the chosen layout pattern, one line on why, and the layout you rejected and why.
- The regions in order, each with the chosen pattern, one line on why, and the alternative you rejected and why.
- Phone and wide screen: which regions move, collapse or stay fixed on each (for example a sidebar that becomes a drawer, or a split view that becomes a list and then a detail).
- Accessibility points from the chosen patterns that this page must not miss.
- Links to each chosen pattern.
Offer to fetch the code with get_pattern_source for the patterns the user wants to build.`;
  return text;
}

export function planPageMessages(page?: string) {
  return [{ role: "user", content: { type: "text", text: planPageText(page) } }] as const;
}
