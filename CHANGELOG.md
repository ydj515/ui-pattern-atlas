# Changelog

Notable changes in each release. Pushing a version tag creates its GitHub release from that
version's section below ([`release.yml`](.github/workflows/release.yml)).

## Unreleased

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
