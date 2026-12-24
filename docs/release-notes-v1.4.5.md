# UI Pattern Atlas v1.4.5

Until now every address on the site served the same HTML. A link to one pattern, shared in a chat,
previewed as the site's general title and description, and an address that does not exist answered
as if it were the home page.

v1.4.5 gives every page its own title, description and address. It also makes four patterns say more
to screen readers, and removes catalog features that repeated what search already does.

Site: <https://ui-pattern-atlas.pages.dev>

## Every page has its own preview

- Patterns, comparisons and user flows, in Korean and English, now carry their own title,
  description and canonical address in their HTML, so a shared link previews the page it opens
  ([#130](https://github.com/ydj515/ui-pattern-atlas/pull/130)).
- Addresses that do not exist answer with a 404 status instead of 200 with the home page's HTML.
- Saved patterns, side-by-side comparisons and pages that do not exist ask search engines not to
  list them.

## Patterns that say more to screen readers

An accessibility check of every Storybook story, followed by reading the flagged components, found
four that left information out ([#131](https://github.com/ydj515/ui-pattern-atlas/pull/131)).

- Long Press reads the message itself, then the hint about holding. Before, only the hint was read.
- Snap to Grid reads the value each widget shows, such as "3°", along with its name and cell.
- Notification Settings says why a required notice cannot be turned off.
- Mini Player's expand button includes the video title, so voice control can use the title on screen.

If you replace a copied `LongPress` with the new version, rename its `label` prop to `hint` and pass
only the hint. The button's name now comes from its content.

## Removed

- Find patterns by problem (`/problems`) and its `/api/recommend` endpoint. The catalog search finds
  the same candidates from a problem's key words, and MCP `recommend_patterns` still takes whole
  sentences ([#127](https://github.com/ydj515/ui-pattern-atlas/pull/127)).
- The New patterns page (`/new`). Release notes list what each release added
  ([#127](https://github.com/ydj515/ui-pattern-atlas/pull/127)).
- The catalog's "Pause thumbnails" and "Patterns with code only" toggles. Thumbnails still stop when
  the device asks for reduced motion, and cards still say "Includes code"
  ([#128](https://github.com/ydj515/ui-pattern-atlas/pull/128)).
- The mobile, tablet and desktop width switch above live demos, and the `/demo/:slug` pages behind it
  ([#126](https://github.com/ydj515/ui-pattern-atlas/pull/126)).

## Other changes

- The "Add to compare" icon is now two opposed arrows (⇄). The two bars it replaces looked like a
  pause button ([#126](https://github.com/ydj515/ui-pattern-atlas/pull/126)).

## Known limitations

- The accessibility check was automated and covered each story as it first appears. The fixes were not
  tried with a real screen reader, and some secondary text is still below the WCAG AA contrast ratio.
- Pattern demo copy, thumbnails and component source are still in Korean only.

## License

MIT
