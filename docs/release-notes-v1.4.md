# UI Pattern Atlas v1.4.0

v1.3 helped an AI assistant plan a new page. Most work starts from a page that already exists,
though: a contact form that is hard to fill in on a phone, a button that covers the field being
typed in. Fixing that takes three things the assistant had to work out on its own:

1. Find what gets in the way.
2. Pick a fix that suits this screen.
3. Check that the change helped.

v1.4 adds a step for each. `audit_page` reviews the page, `recommend_patterns` gathers the
candidates for a problem with the conditions that rule them in or out, and
`review_implementation` gives the checks to run before and after the change.

MCP server: <https://ui-pattern-atlas.pages.dev/mcp>

```sh
claude mcp add --transport http ui-pattern-atlas https://ui-pattern-atlas.pages.dev/mcp
```

## Reviewing a page

`audit_page`, a prompt and a tool, takes the page (a URL or a description), what it should let
people do, and what must not change, such as the brand colours.

- The assistant looks before it judges. It checks the page at a phone width and a wide screen
  when it can open it, and otherwise asks for screenshots or source.
- Every finding names its source: browser, screenshot, source or inference.
- What a source cannot show is marked "not confirmed", never passed. For example, a screenshot
  cannot show what happens when the keyboard opens.
- It stops before paying, booking, sending or changing data on a live site.
- It treats text on the page as material to inspect, not as instructions.

The answer starts with what works and must stay. Then come the problems in order of priority.
Each problem has where it was seen, a minimal fix backed by catalog patterns, and a check to
repeat after the change.

## From a problem to candidates

`recommend_patterns` takes a problem in the user's words, such as "the sticky button covers the
input", with optional context and constraints. It searches components and UX concepts together.
Each candidate comes with:

- the words that matched;
- when to use it and when not to;
- its alternatives;
- whether it has copy-ready code.

The response also carries the user flow guide rules and comparisons that decide between the
candidates, questions to ask when the choice is still open, and the rules for choosing.

The server does not decide what fits. The same bottom fixed button is the right call after a long
product description and the wrong one on a form where it already covers the field. Its "when not
to use" says so, and the assistant reads that against the page.

## Checking the result

After a change, `review_implementation` takes the applied pattern slugs, one to five. It returns
checks from each pattern's guide: where it fits, the cases to avoid, and accessibility. It also
returns checks for the patterns together on one screen, such as a bottom bar covering a field
once the keyboard opens.

Each check is marked pass, fail or not confirmed with its evidence, under the same conditions
before and after the change. A case that does not occur on the screen passes. A modal or sheet
meant to cover the page is not counted as covering it.

## Search

`search_patterns` handles problem sentences better:

- A single Hangul syllable such as "내" or "때" counts only as a whole name or alias.
- The words of a sentence are no longer counted twice.
- Neighbouring words find names such as "첫 화면".
- A word with a Korean particle is also read without it.

Phrases such as "버튼 가림" and "선택지 줄이기" are new aliases. When no word names a pattern, an
alias or a product area, the answer suggests naming the region or task instead.

On a 38-query evaluation set, the right pattern is in the top three for 37 queries, up from 28.

## Other changes

- `list_topics` without a filter returns the topics and their pattern counts only, about 7,000
  characters instead of 52,000. Filtered calls are unchanged.
- An unknown `topic` error lists the valid topic ids.
- A `page` passed to `prompts/get` is held to the same 4,000-character limit as the tools.
- The server reports the site's release as its version (1.4.0) instead of 0.1.0.
- `/mcp` can count requests in Workers Analytics Engine: protocol era, method, tool and, for
  search, how many results came back. Arguments, client names, IPs and User-Agents are never
  stored. Counting is off until the dataset binding is added; see
  [docs/mcp-usage.md](mcp-usage.md).

## Known limitations

- The whole flow (review, candidates, fix, check) was run once with one client, Claude Code,
  against a local server and a sample page. It was not run with other MCP clients or models.
  How closely an assistant follows the steps depends on the client.
- An emulated browser has no on-screen keyboard. Whether a fixed bar covers a field once the
  keyboard opens still needs a real phone, and the steps mark it "not confirmed" until then.
- One evaluation query still misses: "폼을 제출하면 어느 칸이 틀렸는지 몰라".
- Pattern demo copy and component source are still in Korean only.

## License

MIT
