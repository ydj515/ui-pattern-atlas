# UI Pattern Atlas v1.4.2

v1.4.2 fixes what got in the way of using the catalog day to day: copied examples that did not
compile outside Atlas, demos that stayed blank when they failed, searches that were lost on the
way back, and links that pointed at the wrong page.

Site: <https://ui-pattern-atlas.pages.dev>

## Copied code works on its own

- Usage files import their component from the same folder (`./DropdownMenu` instead of Atlas's
  `@/shared/ui/patterns/...` path), so the component and usage files work side by side once
  copied ([#80](https://github.com/ydj515/ui-pattern-atlas/issues/80)).
- The code tab, the Markdown page copy and MCP `get_pattern_source` hand out the same files.
- A test now compiles every component with its usage file in a folder of its own, with only React
  and no Atlas path aliases ([#96](https://github.com/ydj515/ui-pattern-atlas/issues/96)).

## Demos that fail to load

A live demo that fails to load says so instead of leaving a blank, busy stage, and offers Try
again; Start over retries it too. When a retry fails as well, it suggests reloading the page
([#82](https://github.com/ydj515/ui-pattern-atlas/issues/82)).

## Search

- The roadmap and comparison guide searches live in the address (`?q=`), like the catalog
  search. Going back from a detail page, reloading or opening a shared link shows the same
  search, and the roadmap keeps its topic alongside it. Typing adds no history entries
  ([#83](https://github.com/ydj515/ui-pattern-atlas/issues/83)).
- Searching for a pattern's slug, such as `before-after-slider`, shows that pattern first in the
  catalog search, the command palette and MCP `search_patterns`. MCP searches components unless
  `kind` is `"concept"` or `"all"`, so a concept's slug needs one of those ([#84](https://github.com/ydj515/ui-pattern-atlas/issues/84)).
- Searching everything in the catalog lists the user flow guides whose name, question or steps
  match, next to patterns and comparisons. Flow search also ignores spacing and case, and matches
  each word anywhere in the flow ([#81](https://github.com/ydj515/ui-pattern-atlas/issues/81)).

## Other fixes

- In a page copied as Markdown, Alternatives links between a concept and a component point at the
  target's own address (`/patterns/…` or `/concepts/…`), keeping `/en/` on English pages
  ([#85](https://github.com/ydj515/ui-pattern-atlas/issues/85)).
- `pnpm run dev`, `test` and `build` no longer warn that the Vite config imports a file without
  its extension, which the upcoming native config loader would not support ([#99](https://github.com/ydj515/ui-pattern-atlas/issues/99)).

## Known limitations

- Pattern demo copy, thumbnails and component source are still in Korean only.

## License

MIT
