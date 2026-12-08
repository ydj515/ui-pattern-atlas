/** The page-planning prompt: from a page description to a layout with a pattern per region. */
export const PLAN_PAGE_PROMPT = {
  name: "plan_page",
  title: "Plan a page with UI patterns",
  description:
    "Turns a description of a page into a top-to-bottom layout and picks a UI pattern for each " +
    "region, with the reason and the rejected alternative.",
  // No arguments: Claude Code (checked with 2.1.332) passes only the first word after the
  // slash command to a prompt argument, so the description is read from the conversation.
  arguments: [],
} as const;

/**
 * The planning steps. A client that sends a `page` value gets it quoted; otherwise the
 * description is whatever the user writes with or after the command.
 */
export function planPageMessages(page?: string) {
  const subject = page
    ? `Page:\n${page}`
    : "Page: the one the user describes in this conversation, including any text they typed " +
      "after this command. If they have not described it yet, ask what the page is for, who " +
      "uses it and what it must show or let people do, then continue.";
  const text = `Plan this page with the UI Pattern Atlas tools.

${subject}

Steps:
1. Split the page into regions in the order a user meets them (e.g. header, filters, list, detail, primary action, feedback). Name the job each region does.
2. If the page as a whole matches a situation (checkout, booking, onboarding, sign-in, settings, empty or error states…), call list_topics with section "situations" and read that topic's patterns first.
3. For each region, call search_patterns with a few words for its job (language "ko" for a Korean description, "en" otherwise), then get_pattern on the two or three best candidates.
4. Choose one pattern per region. Reject a candidate when its whenNotToUse matches the page. When two candidates look interchangeable, check list_comparisons.
5. Do not invent patterns. If nothing in the catalog fits a region, say so and describe plain markup instead.

Answer in the language the page description is written in, with:
- The layout as an ordered list of regions, each with the chosen pattern, one line on why, and the alternative you rejected and why.
- Accessibility points from the chosen patterns that this page must not miss.
- Links to each chosen pattern.
Offer to fetch the code with get_pattern_source for the patterns the user wants to build.`;
  return [{ role: "user", content: { type: "text", text } }] as const;
}
