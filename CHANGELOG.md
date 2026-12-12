# Changelog

Notable changes in each release. Pushing a version tag creates its GitHub release from that
version's section below ([`release.yml`](.github/workflows/release.yml)).

## Unreleased

## 1.2.0 - 2026-12-12

- Add user flow guides under a new User flows tab in the catalog (`/guides` opens it), with the
  flows listed in the side index like the topics on other tabs. Each one walks through a service flow from start to finish, lets you change the conditions,
  switches the UI for its key step, and recommends one with what each option gives and costs:
  - From a sneaker page to checkout: size buttons or a dropdown list, with low or full stock
    counts, a sold-out size with restock alerts, delivery dates that differ by size, several sizes
    in one order, and product photos that zoom in place with a minimap. A cart badge, an order
    sheet with address, per-size arrival and saved cards to swipe through, with instalments on
    credit cards and a screen to add a new card (scan it with the camera or type it in, and
    agree to the card terms, each opening in full
    with an Agree button), and an order confirmation follow. A size guide charts mm, US and UK sizes
    and suggests a size from a measured foot length; the order sheet takes a delivery note,
    coupons and points, totals the discounts, and asks for the order to be agreed to before paying.
    The address can change to another saved one or a new one, the cart opens to change, remove
    and order its sizes, and the order's page shows its status and cancels it with a reason.
  - Signing up for a running club: pointing out mistakes while typing, on leaving a field or on
    sign-up, with strict password rules, an email that is already registered and a screen reader
    that reads every error aloud. Signing up opens a welcome screen with the next run to join, an
    already registered email leads to a log-in screen, and the password can be shown while typed.
    The form asks for the password twice, splits the terms into required and optional ones with
    an agree-all box and each term readable in place, and suggests the address meant when an email
    domain looks mistyped. The welcome screen resends the verification email after a wait, and
    the email has to be verified from the inbox before joining a run; the log-in screen checks
    the password, locks after five wrong ones, and sends a password reset link.
  - Signing in to a coworking app: code boxes, one field with autofill from the text, or a mail
    link, on the phone the text comes to, a laptop with mail open or a shared meeting room PC, with
    a screen reader. The code counts down and expires, a wrong code shows the tries left and locks
    after five, a new code can be sent after a wait (older codes stop working), and signing in on
    a shared PC warns before keeping the session; the signed-in screen can log out. A day allows
    five codes, and the resend link counts down what is left.
  - Booking a hotel room: a calendar, date chips or typed dates for this weekend or three months
    out, with weekend and holiday-eve prices far above weeknights, sold-out nights and a two-night
    weekend minimum. Every night has its own price, shown under its date in the calendar with the
    month's cheapest in green. The date field reads like a booking app's, such as
    "12.12(Sat) – 12.13(Sun), 1 night". A free-cancellation or cheaper non-refundable rate
    (the only one left for tonight) sets the total, and booking opens a confirmation with a
    booking number, check-in times and the amount paid, which can be added to a calendar. Before
    that, a payment step takes the guest's name and mobile number, a payment method and agreement
    to the cancellation rules.
  - Sending money to a friend: picking an amount, add buttons or a keypad for club dues, a share
    of dinner or a month's rent, from a request in a chat to a transfer screen. Sending asks to
    confirm the account, fee and a memo, warns about a mismatched or repeated amount, asks for a
    six-digit PIN on a shuffled keypad, keeps to a daily limit, and ends on a done screen with the
    balance left; the chat shows each transfer.
  - Selling a used item: uploading photos on posting, as they are picked or after posting, on a
    fast, slow or dropping connection. Photos can be removed (the first one is the cover), the
    title and price are edited and checked before posting, the price formats as typed, and the
    item can be given away or open to offers; the description counts its characters. Photos are
    picked in order from an album or from the device (pictures up to 10 MB, no videos), can be
    moved or made the cover, and the listing takes a category. Closing the form offers to keep a
    draft, which opens again later.
  - Changing library notification settings: saving on every change, a Save button or asking on
    leaving, with an unreliable network and an email field among the switches. The shelf lists
    borrowed and reserved books with their alerts, and settings preview the notifications. The
    due-date reminder can come 1, 3 or 7 days before, and quiet hours silence notifications
    overnight, which the preview marks. When the phone's own setting blocks notifications, the
    settings and the shelf say that none will arrive.
  - Starting a budget app: welcome slides, a tour, a setup checklist or empty states, for a
    first-timer, someone who installed it from an ad, someone moving from another app or someone
    back after an update. Spending is logged in a sheet with an amount, place and category, the
    budget is set or changed in its own sheet (going over shows by how much). Records take a
    date, open to be changed or deleted, and a deleted record can be put back.
  - Finding a studio to rent: filters that apply on every tap, on an Apply button or with the
    matching count on the button, with slow results and a neighborhood with few listings. Each
    listing opens with its price breakdown, room details, photos to step through and an inquiry
    form (questions, a visit day and a phone number), and can be saved. A map view groups listings that sit
    close together into one marker with their count, drags and zooms, and splits the groups as it
    zooms in. Pressing a group zooms in on its rooms, which slide out to their own spots. The map counts the rooms in view and marks saved rooms with a heart, the list and the map can both show only the saved rooms, and the list sorts by monthly cost (rent and maintenance, shown on each room), the walk to the station or size. Taking a room off the saved list moves the focus to the next one, and Escape closes the map sheet; filters for layout, deposit, rent with or without the maintenance fee, size and move-in date, the conditions applied as chips that take them off, an alert for the current conditions, and an empty result that says which condition to drop; the guide suggests the list or the map for what renters look at first.
  - Reordering a playlist: a drag handle, up and down buttons or a row menu, in a short or long
    list, with a keyboard. Songs show their length and the playlist its total, the song on top
    plays and pauses with its progress and goes on to the next, songs can be added, and a song
    taken out (from its menu or with a remove button) can be put back with undo.
  - Clearing out promo mail: deleting at once, undo or a dialog, with no trash or a starred mail
    mixed in among the promos. Any mail can be starred, and the dialog warns about it. Folders
    switch, mail opens to read and delete, and the trash restores what was deleted. Mail can be
    searched by sender or subject, unread mail is bold and counted per folder until it is opened
    or marked as read, a promo sender can be unsubscribed from, and the trash empties after a
    confirmation. Mail can be archived and moved back, a promo moved to the inbox, and every
    promo from one sender picked at once.
  - Shopping for a keyboard: page numbers, load more or infinite scroll over 24 or 300 results,
    with a footer people use and coming back from a product. Results sort by price or reviews, switch between a list, large photos and small photos (the guide suggests one for what shoppers
    go by),
    show discounts and arrival days, and a product can go into the cart by quantity. Results can
    be searched by name, narrowed to products arriving tomorrow, on sale or rated 4.5 and up, and
    say when nothing matches; products can be saved to a wishlist from the card or the product.

  Like pattern pages, each guide has a table of contents on the right, links to other flows and
  a Copy page button; the copied Markdown has the conditions set at that moment and the choice
  they point to.

- Product Variant Selector guidance now points to an open list when delivery dates differ by
  size, and allows an enabled buy button that explains what is missing when pressed.
- OTP Input: Delete or Cut on a box now removes its digit; before, the digit came back.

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
