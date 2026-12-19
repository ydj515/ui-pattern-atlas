# UI Pattern Atlas v1.4.3

Choosing a UI for a checkout screen rarely ends at the first search. You narrow 630 patterns down
to the ones you can build, come back to the candidates later, check how each behaves on a phone
and a wide screen, compare two or three of them, and then copy the code into your project. Until
now each of those steps meant starting over from the search box.

v1.4.3 keeps the candidates with you. Filter to patterns with code, save the ones worth another
look, put two or three side by side, resize the live demo, and download the files as a folder
that compiles on its own.

Site: <https://ui-pattern-atlas.pages.dev>

## Narrowing to patterns you can build

"Patterns with code only" under the catalog bar keeps the patterns that offer implementation
files ([#89](https://github.com/ydj515/ui-pattern-atlas/issues/89)).

- It keeps the search and the tab, and lives in the address (`?code=1`), so a filtered search can
  be shared.
- When nothing matches, the empty result offers to turn the filter off.
- Cards that include code say "Includes code", using the same rule as MCP `get_pattern_source`.

## Saving candidates

A star on each card and pattern page saves the pattern, and `/saved` lists the saved patterns with
the 12 viewed most recently ([#87](https://github.com/ydj515/ui-pattern-atlas/issues/87)).

- The lists stay on this device (`localStorage`). There is no sign-in, and Korean and English
  pages share them.
- A change made in another tab is kept: each change reads the saved list before writing it. Two
  changes in two tabs at the same instant can still lose one.
- When storage is blocked or damaged, the site still works and the lists start empty.

## Comparing patterns side by side

Any two or three patterns can be compared at `/side-by-side?patterns=a,b,c`
([#88](https://github.com/ydj515/ui-pattern-atlas/issues/88)).

- Each section repeats the patterns in the order picked: description, live preview, when to use,
  when not to use, accessibility and code.
- Pick patterns from catalog cards, pattern pages or the comparison page itself. A tray at the
  bottom keeps the picks while you browse and opens the comparison once two are picked.
- The address restores the picks. Unknown, repeated or extra patterns are dropped with a note.
- The written comparison guides stay at their addresses and link to the free comparison.

## Checking a demo at other widths

Above the live demo, choose Mobile (375px), Tablet (768px), Desktop (1280px) or Full
([#90](https://github.com/ydj515/ui-pattern-atlas/issues/90)).

- A fixed width runs the demo on its own in a frame of that width, so its media queries, sheets
  and dialogs behave as in a window of the same size.
- A frame wider than the screen scrolls sideways inside the stage and starts centred.

## Pausing thumbnails

"Pause thumbnails" in the catalog stops every looping thumbnail at once and plays them again
([#91](https://github.com/ydj515/ui-pattern-atlas/issues/91)).

- Paused thumbnails rest on the same representative frame as with reduced motion, never on an
  empty stage or a lone pointer.
- The choice is remembered on this device and applies to thumbnails that appear later. When
  storage is blocked it still works for the visit.
- When the device asks for reduced motion, thumbnails are already still; the toggle shows that
  and says why.

## New patterns by release

`/new` lists the patterns each release added, newest first, with the release date and a link to
its GitHub release ([#92](https://github.com/ydj515/ui-pattern-atlas/issues/92)).

- Patterns that only moved to another topic are not listed.
- A test fails when the list and `CHANGELOG.md` disagree on a version, a date or the number of new
  patterns.
- The catalog links the newest additions under the search field.

## Downloading a pattern's files

"Download files" in a pattern's code tab saves its files and a README as one `<slug>.zip`
([#93](https://github.com/ydj515/ui-pattern-atlas/issues/93)).

```text
dropdown-menu/
├── DropdownMenu.tsx
├── DropdownMenuDemo.tsx
└── README.md
```

- The files import each other with `./` and compile without Atlas path aliases.
- The README, in the page language, lists the files and the setup: React 19, TypeScript and
  Tailwind CSS v4.
- If a file fails to load, nothing is downloaded. Files that loaded can still be copied from their
  tabs; the one that failed needs another try.
- Concept entries have no implementation files, so they have no download.

## Known limitations

- Saved patterns and recently viewed patterns stay on one device and one browser; they do not
  sync.
- Comparison picks last for the browser tab (`sessionStorage`); the address keeps a comparison
  you want to share or reopen.
- The downloaded ZIP is uncompressed. The files are a few kilobytes, so it stays small.
- Pattern demo copy, thumbnails and component source are still in Korean only.

## License

MIT
