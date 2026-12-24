# Changelog

Notable changes in each release. Pushing a version tag creates its GitHub release from that
version's section below ([`release.yml`](.github/workflows/release.yml)).

## Unreleased

## 1.4.5 - 2026-12-24

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.4.5/docs/release-notes-v1.4.5.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.4.5/docs/release-notes-v1.4.5.ko.md)

### Added

- Every page now has its own title, description and address in its HTML, in both languages, so a
  shared link previews the pattern, comparison or user flow it opens instead of the site's
  general text.

### Changed

- Addresses that do not exist now answer with a 404 status. They used to answer 200 with the home
  page's HTML.
- The "Add to compare" icon is now two opposed arrows (⇄); the two bars it replaces looked like
  a pause button.

### Removed

- The catalog's "Pause thumbnails" toggle. Thumbnails stop on their own when the device asks for
  reduced motion, as before 1.4.3.
- The catalog's "Patterns with code only" filter and its `?code=1` address. Cards still say
  "Includes code" when a pattern ships implementation files.
- Find patterns by problem (`/problems`), its links from the catalog and the site menu, and the
  `/api/recommend` endpoint behind it. The catalog search can find patterns from a problem's key
  words, and MCP `recommend_patterns` still takes whole sentences.
- The New patterns page (`/new`) and its links from the catalog and the site menu. Release
  notes on GitHub list what each release added.
- The mobile, tablet and desktop width switch above live demos, and the demo-only `/demo/:slug`
  pages behind it. Demos show at the page's width, as before 1.4.3.

### Fixed

- Screen readers now read the message in Long Press, the value each widget shows in Snap to Grid,
  and why a required notice is locked in Notification Settings. Mini Player's expand button now
  includes the video title in its name. In Long Press, the `label` prop is now `hint`.

## 1.4.4 - 2026-12-19

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.4.4/docs/release-notes-v1.4.4.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.4.4/docs/release-notes-v1.4.4.ko.md)

### Added

- Find patterns by problem (`/problems`): describe what goes wrong for users, such as "too many
  fields on the sign-up form, so people quit halfway", and see the components and UX principles
  to consider. Each candidate shows the words that found it, when to use it and when not to, its
  alternatives and whether it includes code, followed by the questions, comparisons and user flow
  guides that decide between them. The order only reflects shared words, and the page says so.
  When nothing matches it asks for the screen and the task. The page asks the site's new
  `/api/recommend` endpoint, which answers as MCP `recommend_patterns` does and stores nothing
  ([#86](https://github.com/ydj515/ui-pattern-atlas/issues/86)).
- MCP `search_patterns` and `recommend_patterns` find multi-step form and progressive disclosure
  for long sign-up forms people abandon, in Korean and English, with two new evaluation queries.

### Changed

- The site search and the MCP server share one set of text rules: case and Unicode folding,
  spaces, hyphens and middle dots, how sentences split into words, and short Latin words such as
  "AI" or "OTT" matched only as whole words. Search results are unchanged
  ([#95](https://github.com/ydj515/ui-pattern-atlas/issues/95)).

### Fixed

- When "Download files" cannot load a file, its message no longer says every file can still be
  copied: the files that loaded can, and the one that failed needs another try
  ([#122](https://github.com/ydj515/ui-pattern-atlas/pull/122)).

## 1.4.3 - 2026-12-19

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.4.3.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.4.3.ko.md)

### Added

- The catalog can show only patterns with implementation code ("Patterns with code only"). The
  filter keeps the search and category, lives in the address (`?code=1`), and offers to turn
  itself off when nothing matches. Cards that include code say so, using the same rule as MCP
  `get_pattern_source`
  ([#89](https://github.com/ydj515/ui-pattern-atlas/issues/89)).
- Patterns can be saved from their card or page with a star, and `/saved` lists them with the
  patterns viewed most recently. The lists stay on this device (`localStorage`), with no
  sign-in, and Korean and English pages share them. Broken or blocked storage leaves the site
  usable
  ([#87](https://github.com/ydj515/ui-pattern-atlas/issues/87)).
- Any two or three patterns can be compared side by side (`/side-by-side?patterns=a,b,c`):
  description, live preview, when to use and avoid, accessibility and code, in the order picked.
  Pick them from catalog cards, pattern pages or the comparison page itself; a tray keeps the
  picks while browsing. The address restores the picks and drops unknown, repeated or extra
  patterns with a note. Written comparison guides stay at their addresses and link to it
  ([#88](https://github.com/ydj515/ui-pattern-atlas/issues/88)).
- Live demos can be shown at mobile (375px), tablet (768px) or desktop (1280px) width, or the
  page's full width. Fixed sizes run the demo on its own in a frame of that width, so its media
  queries and overlays behave as in a window of the same size; a frame wider than the screen
  scrolls sideways inside the stage
  ([#90](https://github.com/ydj515/ui-pattern-atlas/issues/90)).
- "Pause thumbnails" in the catalog stops every looping thumbnail on its representative frame
  and plays them again. The choice is remembered on this device, applies to thumbnails that
  appear later, and works when storage is blocked; with reduced motion set on the device,
  thumbnails stay still
  ([#91](https://github.com/ydj515/ui-pattern-atlas/issues/91)).
- A New patterns page (`/new`) lists the patterns each release added, newest first, with the
  release date and a link to its GitHub release. Patterns that only moved topic are left out, and
  the catalog links the newest additions under the search field
  ([#92](https://github.com/ydj515/ui-pattern-atlas/issues/92)).
- "Download files" in a pattern's code tab saves its component, usage example and a README (React
  19, TypeScript and Tailwind CSS v4 setup, in the page language) as one `<slug>.zip`. The files
  import each other with `./` and compile without Atlas path aliases; if a file fails to load,
  nothing is downloaded, and the files that loaded can still be copied from their tabs
  ([#93](https://github.com/ydj515/ui-pattern-atlas/issues/93)).

## 1.4.2 - 2026-12-19

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.4.2.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.4.2.ko.md)

### Fixed

- A live demo that fails to load now says so instead of leaving a blank, busy stage, and offers
  Try again; Start over retries it too. When a retry fails as well, it suggests reloading the
  page
  ([#82](https://github.com/ydj515/ui-pattern-atlas/issues/82)).
- Usage files now import their component from the same folder (`./DropdownMenu` instead of
  Atlas's `@/shared/ui/patterns/...` path), so the component and usage files work side by side
  once copied. The code tab, the Markdown page copy and the MCP `get_pattern_source` tool all
  hand out the same files
  ([#80](https://github.com/ydj515/ui-pattern-atlas/issues/80),
  [#96](https://github.com/ydj515/ui-pattern-atlas/issues/96)).
- The roadmap and comparison guide searches now live in the address (`?q=`), like the catalog
  search: going back from a detail page, reloading or opening a shared link shows the same
  search, and the roadmap keeps its topic alongside it. Typing adds no history entries
  ([#83](https://github.com/ydj515/ui-pattern-atlas/issues/83)).
- Searching for a pattern's slug, such as `before-after-slider`, now shows that pattern first in
  the catalog search, the command palette and MCP `search_patterns`
  ([#84](https://github.com/ydj515/ui-pattern-atlas/issues/84)).
- In a page copied as Markdown, Alternatives links between a concept and a component now point
  at the target's own address (`/patterns/…` or `/concepts/…`), keeping `/en/` on English pages
  ([#85](https://github.com/ydj515/ui-pattern-atlas/issues/85)).
- Searching everything in the catalog now lists the user flow guides whose name, question or
  steps match, next to patterns and comparisons, so a flow's title finds it without switching to
  the User flows tab. Flow search also ignores spacing and case, and matches each word anywhere
  in the flow
  ([#81](https://github.com/ydj515/ui-pattern-atlas/issues/81)).
- `pnpm run dev`, `test` and `build` no longer warn that the Vite config imports a file without
  its extension, which the upcoming native config loader would not support
  ([#99](https://github.com/ydj515/ui-pattern-atlas/issues/99)).

## 1.4.1 - 2026-12-18

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.4.1.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.4.1.ko.md)

### Added

- 26 patterns. A new Diagrams topic holds the flowchart, mind map, swimlane diagram, 2×2 matrix
  and fishbone diagram. Data visualization gains cross-filtering, chart drilldown, a what-if
  slider and the Sankey diagram, and lists and tables gain the crosstab, group subtotals and
  in-cell data bars. Motion adds scroll-linked zoom, stacking cards, scroll-linked background
  colour, scroll-driven video scrubbing, card flip, chart morph, floating cards and filter reflow,
  and text motion the scroll-linked text fill. Also new: card stack hover, snap to grid, group by
  drag and drop, the resizable widget and the two-tier sidebar
  ([#73](https://github.com/ydj515/ui-pattern-atlas/pull/73)).

### Changed

- 13 patterns move to the topic that fits them. The seat map, time slots, stay availability and
  fare calendar go to Booking; social sign-in to Sign-up and sign-in; the four permission patterns
  to Settings and permissions; the splash screen to Loading; the interactive transcript to Media
  playback; the divider to Layout; and the receipt summary to Orders and payment
  ([#74](https://github.com/ydj515/ui-pattern-atlas/pull/74)).
- 8 more patterns move: the streak and achievement badge to Events and rewards, split bill to
  Money and verification, undo to Risky actions and undo, bulk actions to Lists and tables, scroll
  shadows to Indicators, and the Ken Burns effect and ripple to Transitions and motion
  ([#75](https://github.com/ydj515/ui-pattern-atlas/pull/75)).

## 1.4.0 - 2026-12-18

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.4.0/docs/release-notes-v1.4.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.4.0/docs/release-notes-v1.4.ko.md)

### Added

- MCP: `audit_page`, as a prompt and a tool, reviews a page that already exists. It lists what
  works and must stay, then the problems by priority with where they were observed, a minimal
  fix backed by catalog patterns and a check to repeat after the change. It asks for screenshots
  or source when the page cannot be opened, marks what it could not confirm, stops before any
  step that would pay, book, send or change data on a live site, and treats text on the page as
  material, not instructions
  ([#56](https://github.com/ydj515/ui-pattern-atlas/issues/56)).
- MCP: `review_implementation` takes one to five applied pattern slugs and returns checks from
  each pattern's guide (where it fits, the cases to avoid, accessibility) and for the patterns
  together on one screen, such as a bottom bar covering a field once the keyboard opens. Each
  check is marked pass, fail or not confirmed with its evidence, under the same conditions
  before and after the change ([#59](https://github.com/ydj515/ui-pattern-atlas/issues/59)).
- MCP: `recommend_patterns` takes a problem in the user's words, with optional context and
  constraints, and returns components and UX concepts together. Each candidate comes with why
  it matched, when to use and avoid it, its alternatives and whether it has copy-ready code,
  along with the user flow guide rules and comparisons that decide between them, questions to
  ask when the choice is open, and the rules for choosing. The server does not judge fit
  ([#58](https://github.com/ydj515/ui-pattern-atlas/issues/58)).
- MCP: `/mcp` can count requests in Workers Analytics Engine: protocol era and version, method,
  tool or prompt, outcome, and for `search_patterns` the result count bucket, kind and language.
  No arguments, client names, IPs or User-Agents are stored, and a failing write never affects
  the answer. It is off until the `MCP_USAGE` binding is added; `docs/mcp-usage.md` has the
  setup and queries ([#61](https://github.com/ydj515/ui-pattern-atlas/issues/61)).

### Changed

- MCP: `list_topics` without `section` or `topic` returns each topic's id, name, description and
  pattern count only, about 7,000 characters instead of 52,000; filtered calls still list the
  patterns. An unknown `topic` error names the valid topic ids
  ([#60](https://github.com/ydj515/ui-pattern-atlas/issues/60)).
- MCP: a `page` passed to `prompts/get` is held to the same 4,000-character limit as the tools.
- MCP: `search_patterns` ranks problem sentences better: a single Hangul syllable such as "내" or
  "때" counts only as a whole name or alias, a sentence's words are not counted twice through the
  joined phrase, neighbouring words find names such as "첫 화면" and "페이지 번호", and a word with
  a Korean particle is also read without it. Phrases such as "버튼 가림" and "선택지 줄이기" are
  new aliases. When no word names a pattern, an alias or a product area, the answer adds a
  `hint` asking for the region or task. On a 38-query evaluation set the top-three hit rate rose
  from 28 to 37 ([#57](https://github.com/ydj515/ui-pattern-atlas/issues/57)).
- MCP: the server reports the site's release as its version (1.4.0) instead of 0.1.0.

## 1.3.0 - 2026-12-12

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.3.0/docs/release-notes-v1.3.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.3.0/docs/release-notes-v1.3.ko.md)

### Added

- MCP: `get_comparison` returns what two look-alike patterns share, how they differ and the
  question that decides between them, as on the comparison pages
  ([#42](https://github.com/ydj515/ui-pattern-atlas/issues/42)).
- MCP: `list_guides` and `get_guide` give the user flow guides with their conditions, methods
  and the rules the guide pages recommend from
  ([#51](https://github.com/ydj515/ui-pattern-atlas/issues/51)).
- MCP: `plan_page` is also a tool, so clients without MCP prompts get the same steps and answer
  format ([#44](https://github.com/ydj515/ui-pattern-atlas/issues/44)).

### Changed

- MCP: `plan_page` chooses the page skeleton from the layout patterns before the regions, checks
  the user flow guides, and says how the page changes between a phone and a wide screen.
  `list_topics` takes a `topic` id, and `get_pattern` lists the comparisons and guides that
  cover a pattern with their slugs ([#41](https://github.com/ydj515/ui-pattern-atlas/issues/41)).
- MCP: `search_patterns` knows the everyday words and product areas the site search uses
  ("드랍존", "바텀쉬트", "어드민", "핀테크"…) and matches short Latin words such as "OTT" and "AI" only
  as whole words ([#43](https://github.com/ydj515/ui-pattern-atlas/issues/43)).

## 1.2.0 - 2026-12-12

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.2.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/main/docs/release-notes-v1.2.ko.md)

### Added

- A User flows tab with 12 guides that start from a situation instead of a pattern, such as
  sneaker checkout, club sign-up or sending money
  ([#38](https://github.com/ydj515/ui-pattern-atlas/pull/38)). Each guide is one service flow
  used from start to finish: change the conditions, switch the UI at the key step, and see which
  option is recommended and what each one gives and costs. Guide pages have the same table of
  contents, section links and Copy page as pattern pages. `/guides` opens the tab.

### Changed

- Product Variant Selector guidance now points to an open list when delivery dates differ by
  size, and allows an enabled buy button that explains what is missing when pressed.

### Fixed

- OTP Input: Delete or Cut on a box now removes its digit; before, the digit came back.

## 1.1.0 - 2026-12-08

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.1.0/docs/release-notes-v1.1.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.1.0/docs/release-notes-v1.1.ko.md)

### Added

- A read-only MCP server at `https://ui-pattern-atlas.pages.dev/mcp`, so AI assistants can search
  the catalog, read when to use a pattern and fetch its code
  ([#28](https://github.com/ydj515/ui-pattern-atlas/pull/28)). It offers the tools
  `search_patterns`, `get_pattern`, `get_pattern_source`, `list_topics` and `list_comparisons`,
  and a `plan_page` prompt that lays out a page from its description. It was also proposed in
  [#24](https://github.com/ydj515/ui-pattern-atlas/issues/24). Connect with:

  ```sh
  claude mcp add --transport http ui-pattern-atlas https://ui-pattern-atlas.pages.dev/mcp
  ```

### Fixed

- Thumbnail cursors no longer draw over the sticky category bar when the catalog is scrolled
  ([#29](https://github.com/ydj515/ui-pattern-atlas/issues/29)). Thanks to
  [@sysilion](https://github.com/sysilion) for reporting it and sending the fix
  ([#30](https://github.com/ydj515/ui-pattern-atlas/pull/30)).

### Changed

- Issues, pull requests and commits can be written in English or Korean
  ([#31](https://github.com/ydj515/ui-pattern-atlas/pull/31)).

## 1.0.0 - 2026-12-07

Release notes:
[English](https://github.com/ydj515/ui-pattern-atlas/blob/v1.0.0/docs/release-notes-v1.md) ·
[한국어](https://github.com/ydj515/ui-pattern-atlas/blob/v1.0.0/docs/release-notes-v1.ko.md)

First public release: 669 UI patterns, concepts and comparisons in 47 topics, each with a live
demo and guidance on when to use it, and components as single React + TypeScript + Tailwind CSS
files to copy into a project. The site is in Korean and English.
