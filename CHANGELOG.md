# Changelog

Notable changes in each release. Pushing a version tag creates its GitHub release from that
version's section below ([`release.yml`](.github/workflows/release.yml)).

## Unreleased

- Add an interactive shoe-size guide comparing size buttons with a dropdown list. The demo covers
  low-stock or full inventory counts, sold-out sizes with restock alerts, per-size delivery dates,
  several sizes in one order with stock-limited quantities, like, cart and buy buttons that
  confirm with a toast, and product photos that zoom in place with a minimap.
- Add a date-input guide on a hotel room booking page, comparing a calendar, date chips and typed
  dates for a stay this weekend or in three months. Conditions add nightly prices that vary,
  sold-out nights and a two-night weekend minimum; the calendar shows prices and blocks days that
  can't be booked, and a stay that no longer fits is cleared with a notice.
- Add three more situation guides, each a working service page: a cart comparing a stepper, a
  quantity list and typing for a few pens or a group order, with packs of 10 and limited stock; a
  mailbox comparing deleting at once, undo and a dialog, with no trash or a starred mail mixed in
  among the promos; and shop search results comparing page numbers, load more and infinite
  scroll, with 24 or 300 results, a footer people use and coming back from a product.
- Add a guides index at `/guides`, linked from the header on wider screens, the phone menu and
  the catalog home.
- Product Variant Selector guidance now points to an open list when delivery dates differ by
  size, and allows an enabled buy button that explains what is missing when pressed.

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
