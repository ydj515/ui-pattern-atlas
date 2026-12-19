# Design System

UI Pattern Atlas is a dictionary of UI patterns. The site looks like one: ink on white
paper, plain sans headwords, and a single highlighter colour that marks what you selected or
searched for. The patterns themselves are the colourful part; the chrome stays quiet.

Tokens live in [`src/app/styles/global.css`](src/app/styles/global.css) (`@theme`). Use the
token names below in class names, never raw values. `src/app/styles/designTokens.test.ts`
fails on raw hex colours, default palette colours, default type steps and arbitrary
font sizes or radii in site chrome.

**Scope.** These tokens are for the site chrome only. Components in
`src/shared/ui/patterns/` and the catalog demos and thumbnails use the default Tailwind
palette so they can be copied into any project.

## Colour

Light and dark themes. The site follows the operating system until the visitor presses the
sun/moon toggle in the header; the choice is stored per browser and applied to `<html data-theme>` before first
paint (inline script in `index.html`). Only colour values change between themes, never class
names. Use the `dark:` variant only when a role genuinely needs a different utility.

| Token            | Light                   | Dark      | Role                                                              |
| ---------------- | ----------------------- | --------- | ----------------------------------------------------------------- |
| `paper`          | `#ffffff`               | `#141517` | Page background, text on `ink`                                    |
| `ink`            | `#1d1f23`               | `#e8e9eb` | Primary text, primary button, focus outline                       |
| `graphite`       | `#5f6670`               | `#a2a8b1` | Secondary text, meta, inactive navigation (≥ 5.9:1)               |
| `subtle`         | `#8b919a`               | `#6f757e` | Placeholders and disabled text only                               |
| `rule`           | `#e3e5e8`               | `#2a2d31` | Dividers and section rules                                        |
| `rule-strong`    | `#c4c9d0`               | `#43474e` | Input borders, resting link underline                             |
| `field`          | `#f1f2f4`               | `#1d1f22` | Card thumbnail surfaces, selected tabs                            |
| `field-hover`    | `#e8eaed`               | `#25282c` | `field` under the pointer                                         |
| `marker`         | `#ffe45c`               | same      | Highlighter: selected category, search matches, current topic dot |
| `marker-ink`     | `#1d1f23`               | same      | Text on `marker`                                                  |
| `positive`       | `#047857`               | `#34d399` | "When to use" marks                                               |
| `negative`       | `#be123c`               | `#fb7185` | "When not to use" marks                                           |
| `canvas`         | `#f1f2f4`               | `#dfe2e6` | Live demo stage. Stays light: demos are light-only UIs            |
| `canvas-raised`  | `#ffffff`               | `#f5f6f7` | Hover on `canvas`                                                 |
| `canvas-ink`     | `#1d1f23`               | same      | Text on `canvas`                                                  |
| `canvas-muted`   | `#5f6670`               | same      | Secondary text on `canvas`                                        |
| `canvas-danger`  | `#c4202b`               | same      | Errors and destructive actions in demo services                   |
| `canvas-success` | `#157038`               | same      | Met rules and finished steps in demo services                     |
| `canvas-warning` | `#b54708`               | same      | Low stock and other cautions in demo services                     |
| `canvas-bank`    | `#2b63e0`               | same      | Brand colour of the bank in the money demo: main button, choices  |
| `canvas-market`  | `#c4480c`               | same      | Brand colour of the second-hand market demo: main button          |
| `canvas-office`  | `#0b7a5a`               | same      | Brand colour of the coworking demo: links, focused fields         |
| `canvas-music`   | `#6b3fd4`               | same      | Brand colour of the music demo: covers, next song                 |
| `canvas-budget`  | `#0e6f8a`               | same      | Brand colour of the budget app demo: add button, progress         |
| `scrim`          | `rgb(0 0 0 / .45)`      | same      | Backdrop behind modal UI (search palette)                         |
| `code-bg`        | `#1e1e1e`               | same      | Code block surface (VS Code Dark+)                                |
| `code-fg`        | `#d4d4d4`               | same      | Plain code and code toolbar text                                  |
| `code-muted`     | `#8b8b8b`               | same      | Secondary code toolbar text                                       |
| `code-rule`      | `rgb(255 255 255 / .1)` | same      | Dividers and borders on `code-bg`                                 |

Syntax colours come from the shiki Dark+ theme and are not tokens. The copy-paste
components and thumbnails are light-only samples; they keep their own palette in both themes.

## Typography

| Family  | Font                     | Use                                                  |
| ------- | ------------------------ | ---------------------------------------------------- |
| `sans`  | Pretendard Variable      | All site chrome, headwords included                  |
| `serif` | Noto Serif KR (600, 700) | Pattern demos and thumbnails only, never site chrome |
| `mono`  | System monospace         | Code only                                            |

Headwords are told apart from body text by size, weight and tighter tracking. Keyboard hints
(`<kbd>`) are chrome too: give them `font-sans`, since Tailwind's base styles set them in
`mono`. Both web fonts are self-hosted from npm and split by `unicode-range`. Pretendard
loads with the first CSS; Noto Serif KR does not. A pattern whose demo or thumbnail uses
`font-serif` wraps that loader in `withSerifFont`, so the serif arrives with the sample. Korean
text wraps between words (`word-break: keep-all`).

| Token           | Size / line height / tracking | Use                                                |
| --------------- | ----------------------------- | -------------------------------------------------- |
| `text-display`  | 40 / 1.15 / −0.025em          | Page titles                                        |
| `text-title`    | 28 / 1.25 / −0.015em          | Section and category headings; 24 / 1.3 below `sm` |
| `text-headword` | 19 / 1.4                      | Pattern names in cards and lists                   |
| `text-lead`     | 17 / 1.75                     | Intro paragraphs, pattern descriptions             |
| `text-body`     | 16 / 1.75                     | Body copy and guidance lists                       |
| `text-body-sm`  | 15 / 1.6                      | Card definitions, category tabs                    |
| `text-caption`  | 14 / 1.5                      | Meta, buttons, navigation                          |
| `text-micro`    | 12 / 1.4                      | Counts and keyboard hints                          |
| `text-code`     | 13 / 1.85                     | Code blocks                                        |

Weights: 400 body, 500 emphasis and section titles (`title`), 600 page titles (`display`) and
headwords. Pretendard thickens as it grows, so 700 is never used and 28px section titles
stay at 500. Paragraphs fill the width of
their content column (about 57rem on the detail page, ~55 Korean characters per line), so
text lines up with the preview and code blocks beside it.

## Spacing and layout

- Tailwind's 4px spacing scale, nothing off-scale.
- Page container: `max-w-page` (72rem), gutters `px-4` / `sm:px-6`.
- Pattern detail sections use `space-y-12` between sections and `mt-5` to `mt-8` within each.
  The previous and next pattern links sit at opposite edges with outward-pointing chevrons.
- The live demo stage has a fixed height, `h-preview` (24rem), so a demo changing state never
  moves the page. Keep each demo's tallest state within 288px of content; taller content
  scrolls inside the stage. User flow guides use the taller `h-preview-guide` (44rem) for a
  product gallery and its order form. Below `md` (768px) they stack in
  `h-preview-guide-stacked` (52rem). Switching controls keeps the stage height stable.
- The catalog grid is 1 / 2 / 3 / 4 columns with `gap-x-6 gap-y-10`. Content is left aligned.

## Shape and depth

| Token             | Value | Use                               |
| ----------------- | ----- | --------------------------------- |
| `rounded-tag`     | 3px   | Highlighter marks, keyboard hints |
| `rounded-control` | 6px   | Buttons                           |
| `rounded-input`   | 10px  | Search input                      |
| `rounded-surface` | 12px  | Preview fields, code blocks       |
| `shadow-overlay`  | soft  | Floating UI only (skip link)      |

No shadows on cards or sections; hierarchy comes from rules, surfaces and type. Cards are
outlined with `rule` instead.

## Components

Shared chrome primitives live in `src/shared/ui/primitives/`.

- **Button** (`Button`, `buttonClassName`): `primary` is ink with paper text for the one main
  action on a screen; `quiet` is graphite text with a `field` hover for toolbar actions;
  `quietOnCanvas` is the same on the demo `canvas`; `icon` is a square icon-only button (always
  give it an `aria-label`). Router links that act as buttons use
  `buttonClassName`.
- **Links** (`textLinkClassName`): ink text, `rule-strong` underline that turns ink on hover.
  **Navigation links** (`navLinkClassName`): graphite, ink on hover, no underline.
- **Catalog navigation**: a sticky row of category tabs (All, Components, Screen patterns,
  UX psychology, Design styles, UI comparisons), each with its entry count in `micro` after the
  name. Only the selected tab has a `marker` background. While browsing, a topic index sits in
  a left column on wide screens: every topic on the page with its count, the current one on a
  `field` background with a `marker` dot, and the full topic index at the end. Narrower
  screens show the current topic and a "choose a topic" select under the tabs instead. Under the
  bar, the result count sits beside a "Pause thumbnails" toggle (pause icon) and a "Patterns
  with code only" toggle (`rule` border, `marker` background when on); the code toggle keeps the
  query and tab, and the flows tab has neither. Paused thumbnails show the same representative
  frame as reduced motion; when the device asks for reduced motion the pause toggle shows on and
  dimmed, with a title saying why. During search, the index and picker filter ranked results by topic and show matching counts. Detail breadcrumbs link to both the parent category and the
  specific topic (small screens drop the first step); a separate return link restores the
  catalog query and filters.
- **Search input**: `rounded-input`, `rule-strong` border, ink border and ring on focus. The
  suggestions under it are pills: `rule` border on `field`.
- **Pattern card**: outlined with `rule` in `rounded-surface`, darkening to `rule-strong` on
  hover. The looping thumbnail fills the top on `field`; under a rule, a semibold headword with the
  English term on the next line in `graphite`, an optional `service · scene` example line in `caption`
  `graphite`, and a one-line definition. Entries that ship implementation files end with an
  "Includes code" line in `micro` `graphite`. No shadow; hover underlines the headword and darkens
  the field. A star and a compare `icon` button sit at the right of the headword, outside the
  card link and never over the thumbnail; each is filled in `ink` when on. The compare button
  dims (`aria-disabled`, with a title saying why) once three patterns are picked.
- **Saved patterns**: `/saved` lists the patterns saved on this device and the ones viewed most
  recently, as pattern cards under ruled sections. The header links to it with a star `icon`
  button (the site menu on small screens). A pattern page shows a bordered "Save" toggle with a
  star beside the copy button, and a "Compare" toggle in the same style.
- **Compare tray**: once a pattern is picked for comparison, a `paper` panel with a
  `rule-strong` border and `shadow-overlay` floats at the bottom (centred on wide screens, left of
  the back-to-top button on small ones): the count and "Clear all" / "Compare" on one line, the
  picks as `field` chips with a remove button on a second line that scrolls sideways. It is
  hidden on the comparison page.
- **Side-by-side comparison** (`/side-by-side?patterns=a,b,c`): the chosen patterns as `field`
  cards with their number and a remove button, then ruled sections for description, preview,
  when to use, when not to use, accessibility and code. Each section repeats the patterns in the
  chosen order under a `caption` name, in columns from `md` up and stacked below it.
- **New patterns**: `/new` has one ruled section per release, newest first: the version in
  `title` weight with its date in `caption` `graphite`, the count and an external "release notes"
  text link on the right, then the release's pattern cards, or one `body-sm` `graphite` line when
  it added none. Under the catalog search suggestions, a centred `caption` text link names the
  newest release with additions; the site menu on small screens links the page too.
- **Problem finder**: `/problems` has a labelled `textarea` in the search input style
  (`rounded-input`, `rule-strong` border, ink border and ring on focus), a `caption` `graphite`
  line saying the text is not stored, a `primary` "Find candidates" button, and example problems as
  pills (`rule` border on `field`). Results sit under a ruled `title` heading with a `caption`
  `graphite` line saying the order is not a fit score; loose results add a `field` note. Each
  candidate is a `rule` outlined `rounded-surface` card: `headword` semibold name linking to the
  pattern, the English term in `caption` `graphite`, a `micro` `graphite` line of kind, topic and
  code, the definition, a "found by" line, then when to use and when not to as two columns from
  `md` up, and alternatives as text links. Ruled sections follow for questions, comparisons and
  user flow guide rules. The catalog links the page under the search field, as does the site menu.
- **Demo area**: on a detail page, "Preview" and "Code" tabs (ink underline on the selected
  one) over the demo stage, with "start over" at the right of the row. The code tab holds the
  implementation files under a bordered "Download files" button (download icon, `caption`) with
  a `graphite` line naming the files and the zip; concept entries have no code tab. The section list on the right starts
  with the preview, and "similar patterns" (up to three from the same topic) sit under it; on
  narrow screens they close the page as one line. Above the stage, a segmented radio group
  (Mobile 375, Tablet 768, Desktop 1280, Full) in a `rule` outline marks the chosen size with
  `marker`, and a `caption` line says the width in use. A fixed size shows the demo on its own
  (`/demo/:slug`) in a frame of that width, in a `field` box of the stage's height with a
  `rule-strong` frame border; a frame wider than the box scrolls sideways inside it, starting
  centred.
- **Copy page**: split button below the definition on phones and right of the headword on wider screens (`rule-strong` border,
  `rounded-control`, graphite text with a `field` hover). The main half copies the page as
  Markdown for LLMs; the chevron opens a menu (`rounded-surface`, `shadow-overlay`) with the same
  copy action and a plain-text Markdown view. Arrow keys move, Escape closes.
- **Code block**: `code-bg` surface with Dark+ syntax colours, file tabs above.
- **Storybook** (`mise run storybook`) shows the site primitives with a light/dark toolbar and
  every copy-paste pattern component.
- **Theme toggle**: one `icon` button in the header. The icon shows the current theme (sun or
  moon); the label says what pressing it does.
- **Small-screen header**: the logo, the compact language button (KO or EN) and the site menu.
  A pattern page adds a back button for the previous results or parent topic and shortens the
  site name to "Atlas". Pages outside the catalog include the search palette button.
  On phones, scrolling down hides the header, category tabs and topic picker together.
  Scrolling up brings them back, with the catalog controls directly below the header.
  The site menu contains the full topic index, GitHub and the theme switch.
- **Language menu**: the last item in the desktop header, after a thin `rule` divider: the
  current language name and a chevron as a `quiet` button. It opens a small list (`rounded-surface`,
  `shadow-overlay`) linking the same page in each language, each name written in its own
  language. English pages add one `caption` line under the catalog suggestions and on the demo
  stage saying the demos use Korean UI copy.
- **Search**: the catalog opens with a centred search box and no visible title (the `h1` is
  screen-reader only). The box scrolls with the page. Once it scrolls out of view, a search
  button in the sticky category row returns to the box and focuses it, keeping the query and
  category. Back to top returns to the heading. On every page, ⌘K / Ctrl+K opens the search palette
  at the current scroll position. Outside the catalog, the header also has a button for the palette.
- **Focus**: 2px `ink` outline with 2px offset on every focusable element.

## Imagery and icons

- Inline 20×20 solid SVG icons in `currentColor`, `aria-hidden`, next to a text label.
- No photos or illustrations. Each pattern is shown by its own looping thumbnail, which
  replays the same use case as its detail page demo (see `AGENTS.md`).
- Motion: only the thumbnails loop; they stop on their representative frame under
  `prefers-reduced-motion`.
