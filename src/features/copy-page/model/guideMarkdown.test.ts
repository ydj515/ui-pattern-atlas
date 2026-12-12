import { describe, expect, it } from "vitest";

import { buildGuideMarkdown, type GuidePage } from "@/features/copy-page/model/guideMarkdown";

const page: GuidePage = {
  title: "How should people enter the amount?",
  entry: "Sending money to a friend",
  steps: ["Pick a friend", "Enter the amount", "Send"],
  labels: {
    series: "User flows",
    steps: "Flow",
    shown: "shown now",
    recommendation: "Which fits these conditions?",
    tradeoffs: "Trade-offs of each option",
    good: "Good",
    bad: "Not so good",
    related: "Related patterns",
  },
  conditions: { legend: "Transfer conditions", summary: ["Running club dues: 30,000"] },
  method: { legend: "Amount input", options: ["Pick an amount", "Keypad"], shown: "Keypad" },
  choice: {
    choice: "Pick an amount",
    reason: "The amount is fixed, so one tap is enough.",
    tradeoffs: [{ label: "Keypad", good: "Any amount.", bad: "Many taps." }],
    related: [{ name: "Tabs", path: "/patterns/tabs" }],
  },
};

describe("buildGuideMarkdown", () => {
  it("writes the flow, the conditions set now and the choice they point to", () => {
    const markdown = buildGuideMarkdown(
      page,
      "https://atlas.test/en/guides/send-money?x=1#tradeoffs",
    );
    expect(markdown).toContain("# How should people enter the amount?");
    expect(markdown).toContain("Source: https://atlas.test/en/guides/send-money\n");
    expect(markdown).toContain("Flow: Pick a friend → Enter the amount → Send");
    expect(markdown).toContain("## Transfer conditions\n\n- Running club dues: 30,000");
    expect(markdown).toContain("- Pick an amount\n- Keypad (shown now)");
    expect(markdown).toContain("## Which fits these conditions?\n\n**Pick an amount**");
    expect(markdown).toContain("### Keypad\n\n- Good: Any amount.\n- Not so good: Many taps.");
    // Pattern links stay under the page's language.
    expect(markdown).toContain("- [Tabs](https://atlas.test/en/patterns/tabs)");
  });

  it("links the patterns the same from an address with a trailing slash", () => {
    const markdown = buildGuideMarkdown(page, "https://atlas.test/en/guides/send-money/");
    expect(markdown).toContain("Source: https://atlas.test/en/guides/send-money\n");
    expect(markdown).toContain("- [Tabs](https://atlas.test/en/patterns/tabs)");
  });

  it("links Korean pages to the patterns at the site root", () => {
    expect(buildGuideMarkdown(page, "https://atlas.test/guides/send-money")).toContain(
      "- [Tabs](https://atlas.test/patterns/tabs)",
    );
  });
});
