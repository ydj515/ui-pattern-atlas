# UI Pattern Atlas v1.4.4

Finding a pattern used to start with its name. Search worked if you already knew to look for a
"multi-step form" or "progressive disclosure", but most problems arrive in other words: people
quit the sign-up form halfway, the sticky button covers the field, there are too many options.
Since v1.4, an AI assistant could turn such a sentence into candidates with MCP
`recommend_patterns`; the site itself could not.

v1.4.4 brings that to the site. Describe the problem on `/problems` and see the components and UX
principles to consider, with what speaks for and against each, and what decides between them.

Site: <https://ui-pattern-atlas.pages.dev/problems>

## Find patterns by problem

Write what goes wrong for users, in Korean or English, or start from one of the examples
([#86](https://github.com/ydj515/ui-pattern-atlas/issues/86)).

- Components and UX principles come up together. Each candidate shows the words that found it,
  when to use it and when not to, its alternatives and whether it includes code.
- Below the candidates: the questions that decide between them, comparisons of look-alikes, and
  user flow guides with their rules.
- The order only counts shared words, not how well a pattern fits, and the page says so. A
  candidate's "when not to use" can be the problem itself: for "the sticky button covers the
  input", the sticky action bar comes up with "the keyboard comes up during form input" among its
  cases to avoid.
- When no word names a pattern or a product area, the page marks the candidates as loose. When
  nothing matches, it asks for the screen and the task.
- The problem stays in the address (`?q=`), so a search can be shared or reopened. Each candidate
  can be saved or added to a comparison.

The candidates are exactly what `recommend_patterns` returns: the page asks the site's new
`/api/recommend` endpoint, which runs the same tool. No generative AI is involved, and the
problem is neither stored nor counted.

## Search

- The site search and the MCP server now share one set of text rules: case and Unicode folding,
  spaces, hyphens and middle dots, how a sentence splits into words, and short Latin words such
  as "AI" or "OTT" matched only as whole words
  ([#95](https://github.com/ydj515/ui-pattern-atlas/issues/95)). Before and after results were
  identical for about 2,000 site queries and 720 MCP queries.
- One difference stays on purpose: the site searches as you type, so "tab" already finds "Tabs";
  MCP reads finished sentences and asks for whole words.
- A long sign-up form people abandon now finds the multi-step form and progressive disclosure, in
  Korean and English. Both sentences joined the evaluation set.

## Other changes

- When "Download files" cannot load a file, its message says that the files that loaded can be
  copied from their tabs, instead of promising every file.

## Known limitations

- Candidates come from words, not understanding. A problem phrased far from the catalog's names,
  aliases and descriptions can still bring loose candidates; the page says so when no word names a
  pattern or a product area.
- The problem finder needs the site's server (`/api/recommend`). A static copy of the site without
  the Pages Functions shows the page but cannot load candidates.
- Pattern demo copy, thumbnails and component source are still in Korean only.

## License

MIT
