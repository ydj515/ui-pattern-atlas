# UI Pattern Atlas v1.3.0

Since v1.1, an AI assistant can search the catalog over MCP. Planning a whole page asked more of
it: a layout first, then a pattern for each region, and a reason to pick one of two look-alikes.
The assistant had to work that out on its own.

v1.3 gives it the steps and the material. Describe a page, and `plan_page` chooses the page
skeleton, splits it into regions, and picks a pattern for each with the reason and the option it
rejected. It also says how the page changes between a phone and a wide screen.

MCP server: <https://ui-pattern-atlas.pages.dev/mcp>

```sh
claude mcp add --transport http ui-pattern-atlas https://ui-pattern-atlas.pages.dev/mcp
```

## Planning a page

`plan_page` now works in this order:

1. Choose the page skeleton from the layout patterns, such as a sidebar layout, a split view or a
   sticky bottom button.
2. Split the page into regions in the order people meet them.
3. Read the matching situation topic, such as checkout, booking or sign-in.
4. Check the user flow guides and apply the rule that fits the page.
5. Search for each region, and drop candidates whose "when not to use" matches the page.
6. Settle look-alikes with the comparison's deciding question.

The answer lists the skeleton, each region's pattern, what changes on a phone, accessibility
points and links to each pattern.

`plan_page` is also a tool now, with the same text as the prompt. Clients that do not support MCP
prompts get the same steps.

## New tools

| Tool             | What it returns                                                                                     |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| `get_comparison` | What two look-alike patterns share, how they differ, and the one question that decides between them |
| `list_guides`    | The 12 user flow guides, with their situations and the options each compares                        |
| `get_guide`      | A guide's conditions, what each option does well and badly, and its recommendation rules in order   |
| `plan_page`      | The page-planning steps and answer format, for clients without prompts                              |

`get_guide` uses the same rule table as the guide pages, so the site and MCP recommend the same
option. Each rule names its conditions as the page does, for example: "To delete: 30 promos" with
"Starred mail mixed in" leads to a dialog.

`get_pattern` now lists the comparisons and guides that cover a pattern, with the slugs to read
them. `list_topics` takes a `topic` id to read one topic, such as `layout`.

## Search

`search_patterns` now knows the everyday words and product areas the site search uses, such as
드랍존, 바텀쉬트, 어드민, 핀테크 or OTT. Before, these returned nothing. Short Latin words like OTT
and AI match only as whole words, so "OTT" no longer finds bottom sheets.

## Known limitations

- Which MCP clients support prompts was not checked one by one. The `plan_page` tool covers
  clients without them.
- The tools were checked with the server's tests, not with every MCP client or model. How closely
  an assistant follows the steps and applies the guide rules depends on the client.
- Pattern demo copy and component source are still in Korean only.

## License

MIT
