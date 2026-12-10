# Changelog

Notable changes in each release. Pushing a version tag creates its GitHub release from that
version's section below ([`release.yml`](.github/workflows/release.yml)).

## Unreleased

- Add user flow guides under a new User flows tab in the catalog (`/guides` opens it). Each one walks through a service flow from start to finish, lets you change the conditions,
  switches the UI for its key step, and recommends one with what each option gives and costs:
  - From a sneaker page to checkout: size buttons or a dropdown list, with low or full stock
    counts, a sold-out size with restock alerts, delivery dates that differ by size, several sizes
    in one order, and product photos that zoom in place with a minimap.
  - Signing up for a running club: pointing out mistakes while typing, on leaving a field or on
    sign-up, with strict password rules, an email that is already registered and a screen reader
    that reads every error aloud.
  - Booking a hotel room: a calendar, date chips or typed dates for this weekend or three months
    out, with nightly prices that vary, sold-out nights and a two-night weekend minimum.
  - Sending money to a friend: picking an amount, add buttons or a keypad for club dues, a share
    of dinner or a month's rent.
  - Changing library notification settings: saving on every change, a Save button or asking on
    leaving, with an unreliable network and an email field among the switches.
  - Finding a studio to rent: filters that apply on every tap, on an Apply button or with the
    matching count on the button, with slow results and a neighborhood with few listings.
  - Clearing out promo mail: deleting at once, undo or a dialog, with no trash or a starred mail
    mixed in among the promos.
  - Shopping for a keyboard: page numbers, load more or infinite scroll over 24 or 300 results,
    with a footer people use and coming back from a product.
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
