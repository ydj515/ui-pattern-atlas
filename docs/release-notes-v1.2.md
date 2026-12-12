# UI Pattern Atlas v1.2.0

Knowing what a pattern is called is half the work. The other half is choosing between the ones
that fit, and that depends on the situation. Size buttons are quick to scan until each size arrives
on a different day, and deleting without asking becomes risky once there is no trash.

v1.2 adds a User flows tab with 12 guides that start from a situation instead of a pattern. Each
guide is one service flow you use from start to finish. Change the conditions, switch the UI at
the key step, and the guide recommends one option and says what each one gives and costs.

Website: <https://ui-pattern-atlas.pages.dev/?category=flows>

## The guides

| Flow                            | The question                                            | Options to switch                                  |
| ------------------------------- | ------------------------------------------------------- | -------------------------------------------------- |
| From a sneaker page to checkout | How should shoppers pick a shoe size?                   | Size buttons, dropdown list                        |
| Signing up                      | When should a sign-up form point out mistakes?          | While typing, on leaving a field, on sign-up       |
| Signing in to a coworking app   | How should people enter a sign-in code?                 | Code boxes, one field, mail link                   |
| Booking a hotel room            | How should guests pick the dates of a stay?             | Calendar, date chips, typed                        |
| Sending money to a friend       | How should people enter the amount to send?             | Pick an amount, add buttons, keypad                |
| Selling a used item             | When should chosen photos go up?                        | On posting, as they're picked, after posting       |
| Changing notification settings  | When should changed settings be saved?                  | On every change, Save button, ask on leaving       |
| Starting a budget app           | What should people see the first time they open an app? | Welcome slides, tour, setup checklist, empty state |
| Finding a studio to rent        | When should chosen filters update the results?          | On every tap, Apply button                         |
| Reordering a playlist           | How should people reorder a playlist?                   | Drag handle, up and down buttons, more menu        |
| Clearing out promo mail         | How should a mailbox confirm before deleting mail?      | Delete at once, undo, dialog                       |
| Shopping for a keyboard         | How should search results show the next products?       | Page numbers, load more, infinite scroll           |

## Using a guide

- **Conditions** change the situation, such as a slow or dropping connection, sizes that arrive on
  different days, a screen reader, or mail that cannot come back once deleted.
- **Options** switch the UI at the flow's key step and leave the rest of the flow as it is.
- **Which fits these conditions?** names one option for the conditions set now and gives the
  reason. A table lists what each option gives and costs, and related patterns link to their
  pages in the catalog.
- The demos go past the key step to the screens a real service has around it: errors, limits,
  confirmation and done states. Sign-up locks log-in after five wrong passwords, sending money asks
  for a PIN, and a removed song can be brought back with undo.

Guide pages work like pattern pages: a table of contents on the right, `#` links on section
headings, links to other flows and **Copy page**. The copied Markdown includes the conditions set
at that moment and the option they point to.

The flows are listed in the side index of the User flows tab, where the topics are on other tabs.
`/guides` opens the tab.

## Korean and English

Every guide, its demo included, is in Korean and English. English guides are under `/en/guides/`.

## Other changes

- Product Variant Selector guidance now points to an open list when delivery dates differ by size,
  and allows an enabled buy button that explains what is missing when pressed.
- OTP Input: Delete or Cut on a box now removes its digit; before, the digit came back.

## Known limitations

- Demo data is made up and nothing is saved: reloading a guide starts it over. The transfer PIN
  accepts any six digits.
- The guides have not been checked with a real screen reader, in Safari or on a physical phone.
- Pattern demo copy and component source are still in Korean only.

## License

MIT
