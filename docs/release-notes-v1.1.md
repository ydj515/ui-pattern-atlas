# UI Pattern Atlas v1.1.0

UI Pattern Atlas now runs a read-only MCP server. Your AI assistant can search the catalog, read
when to use a pattern, and fetch its code without leaving the editor.

Endpoint: `https://ui-pattern-atlas.pages.dev/mcp`

## Connecting

```sh
claude mcp add --transport http ui-pattern-atlas https://ui-pattern-atlas.pages.dev/mcp
```

It uses Streamable HTTP and needs no sign-in. It speaks MCP 2026-07-28 and also works with older
clients that start with `initialize`.

## Tools

| Tool                 | What it returns                                                                                        |
| -------------------- | ------------------------------------------------------------------------------------------------------ |
| `search_patterns`    | Patterns for a screen, a region or a task, from Korean or English keywords or a whole page description |
| `get_pattern`        | When to use it and when not to, alternatives, accessibility, look-alikes and its source file names     |
| `get_pattern_source` | The component (React + TypeScript + Tailwind CSS) and its usage example                                |
| `list_topics`        | Topics and their patterns, including whole-screen topics such as checkout or booking                   |
| `list_comparisons`   | Pairs that are easy to mix up, such as toast and snackbar, and what tells them apart                   |

Names, summaries and guidance come in Korean by default, or in English with `language: "en"`.

## Planning a page

The `plan_page` prompt turns a page description into a top-to-bottom layout, with a pattern for
each region, the reason for it, and the alternative it passed over. In Claude Code, type the
description after the command:

```text
/mcp__ui-pattern-atlas__plan_page A salon booking change page; weekend prices differ
```

## What it serves

The same catalog as the site: 604 patterns in 46 topics, 65 comparisons, and source for 455
components. The catalog is rebuilt on every deploy, so new patterns show up without extra work.

The MCP server was also proposed in
[issue #24](https://github.com/ydj515/ui-pattern-atlas/issues/24). Thank you.

## Fixes

- Thumbnail cursors no longer draw over the sticky category bar when the catalog is scrolled
  ([#29](https://github.com/ydj515/ui-pattern-atlas/issues/29)). Thanks to
  [@sysilion](https://github.com/sysilion) for reporting it and sending the fix
  ([#30](https://github.com/ydj515/ui-pattern-atlas/pull/30)).

## Known limitations

- MCP search does not yet use the everyday words and product areas that site search understands.
- Demo copy and component source are in Korean only.

## What's next

- **v1.2: Choosing by situation.** Guides that start from a product situation and walk through
  which patterns to choose.

## License

MIT
