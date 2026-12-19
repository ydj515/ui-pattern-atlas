# UI Pattern Atlas

[![CI](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/ci.yml)
[![Deploy to Cloudflare Pages](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/deploy-cloudflare.yml/badge.svg?branch=main)](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/deploy-cloudflare.yml)
[![Sync Development Standards](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/sync-dev-standards.yml/badge.svg)](https://github.com/ydj515/ui-pattern-atlas/actions/workflows/sync-dev-standards.yml)
![Node.js](https://img.shields.io/badge/Node.js-24.22-339933?logo=nodedotjs&logoColor=white)
![pnpm](https://img.shields.io/badge/pnpm-11.28-F69220?logo=pnpm&logoColor=white)
![React](https://img.shields.io/badge/React-19.3-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8.4-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?logo=tailwindcss&logoColor=white)

**English** · [한국어](README.ko.md)

**Discover, explore, and implement modern UI patterns.**

Website: <https://ui-pattern-atlas.pages.dev/>

[![Browsing UX psychology and UI component previews, trying the Dropdown Menu live demo, and copying its React and Tailwind code](docs/hero.gif)](https://ui-pattern-atlas.pages.dev/)

UI Pattern Atlas is an open-source catalog of UI patterns and components, featuring interactive previews, usage guidelines, and reusable implementations built with React, TypeScript, and Tailwind CSS.

From basic components to complex interaction patterns, it helps developers discover the right UI solutions, understand their behavior, and integrate them into real-world applications.

## Features

- **UI Pattern Catalog**: search by name, Korean name, or what the UI looks like ("확인 창", "토글"), or browse by category. Every card loops a preview of the pattern in use.
- **Find by problem**: don't know a pattern's name? Describe what goes wrong for users on [`/problems`](https://ui-pattern-atlas.pages.dev/problems) and get components and UX principles to consider, with when to use each and when not to.
- **Interactive Previews**: each pattern page has a live demo you can click, type into, and use with the keyboard, followed by when to use it, when not to, alternatives, and accessibility notes.
- **Reusable Implementations**: every component pattern is one self-contained React + TypeScript + Tailwind CSS file. Copy it into your project; no UI library needed.

## Using a pattern

Open a pattern, go to the **Code** tab, and copy the component file. It needs only:

- React 19
- Tailwind CSS v4 (default palette)

The `Usage` file next to it shows the demo's source as an example.

## Using it from an AI assistant (MCP)

The site serves a read-only [MCP](https://modelcontextprotocol.io/) server at
`https://ui-pattern-atlas.pages.dev/mcp` (Streamable HTTP, MCP 2026-07-28 and older clients, no sign-in). Describe a page and
your assistant can lay it out with patterns from the catalog, then fetch their code. Point it at
a page you already have and it can find what gets in the way and suggest fixes backed by the
catalog.

```sh
claude mcp add --transport http ui-pattern-atlas https://ui-pattern-atlas.pages.dev/mcp
```

- Tools: `plan_page`, `audit_page`, `search_patterns`, `recommend_patterns`, `get_pattern`,
  `list_topics`, `list_comparisons`, `get_comparison`, `list_guides`, `get_guide`,
  `get_pattern_source`, `review_implementation`
- When the user describes a problem rather than a pattern ("too many options confuse users"),
  `recommend_patterns` returns components and UX concepts with when to use and avoid each, the
  user flow guide rules and comparisons that decide between them, and the rules for choosing.
  The assistant decides; the server only gathers the evidence.
- After building, `review_implementation` takes the applied pattern slugs and returns checks
  from each pattern's guide and for the patterns together, to mark as pass, fail or not
  confirmed under the same conditions before and after the change. For example,
  `{ "slugs": ["sticky-action-bar", "text-field"] }` includes checking that the bottom bar does
  not cover the field once the on-screen keyboard opens.
- Prompts (the same steps come from the tools of the same name, for clients without prompts):
  - `plan_page` turns a page description into a page skeleton and a pattern for each region,
    with how the page changes between a phone and a wide screen. In Claude Code, type the
    description after the command:
    `/mcp__ui-pattern-atlas__plan_page A salon booking change page; weekend prices differ`
  - `audit_page` reviews a page that already exists: what works and must stay, then the
    problems in order of priority, each with what was observed and where (browser, screenshot,
    source or inference), a minimal fix with its patterns, and a check to run before and after
    the change. It asks for screenshots or source when the assistant cannot open the page, and
    marks what it could not confirm, such as keyboard behaviour from a screenshot:
    `/mcp__ui-pattern-atlas__audit_page https://example.com Make it easier to contact us on phones; keep the brand colours`

## Running locally

```sh
mise install
mise run dev        # the atlas
mise run storybook  # every component and state in Storybook
```

Requires [mise](https://mise.jdx.dev/). See [CONTRIBUTING.md](CONTRIBUTING.md) for all tasks, the project layout, and how to add a pattern.

## Contributing

New patterns and fixes are welcome:

- Suggest a missing pattern or comparison guide, report a bug, ask a question, or share an idea on [GitHub Issues](https://github.com/ydj515/ui-pattern-atlas/issues/new/choose).
- To submit a pull request, start with [CONTRIBUTING.md](CONTRIBUTING.md); project rules are in [AGENTS.md](AGENTS.md) and the visual rules in [DESIGN.md](DESIGN.md).

## License

[MIT](LICENSE)
