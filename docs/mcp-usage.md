# MCP usage counts

`/mcp` counts each request without what was asked, to answer three questions:

- Can the legacy adapter go? [`legacy.ts`](../src/server/mcp/legacy.ts) is removed once legacy
  requests stay under 5% of `/mcp` traffic for a month.
- Does search work in practice? How often `search_patterns` returns nothing, by kind and language.
- Is a multi-pattern `get_pattern` worth adding? How many `get_pattern` calls there are for each
  `plan_page`, `audit_page` and `recommend_patterns` call. The server keeps no sessions, so
  these are ratios of totals, not per conversation.

## What is stored

One data point per request, built in [`usage.ts`](../src/server/mcp/usage.ts). Every text field
comes from a fixed list; anything else is stored as `other`.

| Column    | Field            | Values                                                 |
| --------- | ---------------- | ------------------------------------------------------ |
| `blob1`   | generation       | `modern`, `legacy`, `invalid` (body could not be read) |
| `blob2`   | protocol version | a version the endpoint supports, or `other`            |
| `blob3`   | JSON-RPC method  | `tools/call`, `initialize`… or `other`                 |
| `blob4`   | tool or prompt   | a tool or prompt this server has, `other`, or empty    |
| `blob5`   | outcome          | `ok`, `tool_error`, `rpc_error`, `notification`        |
| `blob6`   | search results   | `0`, `1-3`, `4+` for `search_patterns`, else empty     |
| `blob7`   | search kind      | `component`, `concept`, `all`, `other`, or empty       |
| `blob8`   | search language  | `ko`, `en`, `other`, or empty                          |
| `double1` | HTTP status      | 200, 202, 400…                                         |
| `index1`  | JSON-RPC method  | same as `blob3`, used by Analytics Engine for sampling |

Not stored: tool arguments (`query`, `page`, `goal`, `slug`, `problem`…), client names, IP
addresses and User-Agent strings. `usage.test.ts` checks this. Keeping query text would help
build search evaluation sets, but `page` can hold a private URL or an internal screen
description; that needs a retention period and a notice first, and a separate issue.

Columns are positional: add new fields at the end and never reorder, or old rows and the queries
below stop lining up.

## Where it is stored

Workers Analytics Engine, through a dataset binding on the Pages project. Compared on 2026-12-18
from Cloudflare's documentation:

| Option                        | Cost                                                                                                                                                                        | Kept for                   | Querying                                                 |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | -------------------------------------------------------- |
| Workers Analytics Engine      | Free plan: 100,000 data points written and 10,000 read queries a day; Workers Paid: 10 million and 1 million a month included                                               | 3 months                   | SQL API, Grafana                                         |
| Logs (`console.log`, Logpush) | Live tailing (`wrangler pages deployment tail`) is free but keeps nothing; keeping logs needs Logpush to storage of our own (not checked here: plan availability and price) | Depends on the destination | Whatever the destination offers, after parsing log lines |
| D1 or KV, written per request | Every request becomes a database write, with its own limits and pricing                                                                                                     | Until deleted              | SQL (D1) or key listing (KV), plus our own aggregation   |

Analytics Engine fits: writes do not block the response, three months covers the one-month legacy
rule, and counting by column with SQL is what it is built for. The free allowance covers up to 100,000 `/mcp` requests a day. See
[pricing](https://developers.cloudflare.com/analytics/analytics-engine/pricing/),
[limits](https://developers.cloudflare.com/analytics/analytics-engine/limits/) and
[the SQL API](https://developers.cloudflare.com/analytics/analytics-engine/sql-api/).

The write happens after the answer is built, inside `waitUntil`, and any error is logged and
dropped (`usageRecorder` in `usage.ts`). Without the binding nothing is counted and `/mcp` works
as before.

## Turning it on

1. In the Cloudflare dashboard, open the Pages project, then **Settings → Bindings → Add →
   Analytics Engine**.
2. Variable name `MCP_USAGE`, dataset `ui_pattern_atlas_mcp`. Add it to Production (and Preview
   if wanted). The dataset is created on the first write.
3. Redeploy. Data appears in the SQL API within a few minutes.

## Queries

Send them to the SQL API with an API token that has **Account Analytics: Read**:

```sh
curl "https://api.cloudflare.com/client/v4/accounts/$ACCOUNT_ID/analytics_engine/sql" \
  --header "Authorization: Bearer $API_TOKEN" \
  --data "SELECT ... FORMAT JSON"
```

Analytics Engine may sample busy datasets, so count with `_sample_interval` rather than rows.
A request without an `id` is a notification: the server answers 202 and runs nothing, even for
`tools/call`. It is stored with outcome `notification`, so the call queries below leave it out.

Legacy share per day, over the last 30 days:

```sql
SELECT
  toStartOfInterval(timestamp, INTERVAL '1' DAY) AS day,
  sum(_sample_interval) AS requests,
  sumIf(_sample_interval, blob1 = 'legacy') / sum(_sample_interval) AS legacy_share
FROM ui_pattern_atlas_mcp
WHERE timestamp > NOW() - INTERVAL '30' DAY AND blob1 != 'invalid'
GROUP BY day
ORDER BY day
```

Calls per tool and prompt, with errors:

```sql
SELECT
  blob3 AS method,
  blob4 AS name,
  sum(_sample_interval) AS calls,
  sumIf(_sample_interval, blob5 IN ('rpc_error', 'tool_error')) AS errors
FROM ui_pattern_atlas_mcp
WHERE timestamp > NOW() - INTERVAL '30' DAY
  AND blob3 IN ('tools/call', 'prompts/get')
  AND blob5 != 'notification'
GROUP BY method, name
ORDER BY calls DESC
```

Share of `search_patterns` calls with no results, per week, kind and language:

```sql
SELECT
  toStartOfInterval(timestamp, INTERVAL '7' DAY) AS week,
  blob7 AS kind,
  blob8 AS language,
  sum(_sample_interval) AS searches,
  sumIf(_sample_interval, blob6 = '0') / sum(_sample_interval) AS empty_share
FROM ui_pattern_atlas_mcp
WHERE blob4 = 'search_patterns' AND blob5 = 'ok'
GROUP BY week, kind, language
ORDER BY week, searches DESC
```

`get_pattern` calls for each planning call (`plan_page`, `audit_page`, `recommend_patterns`):

```sql
SELECT
  sumIf(_sample_interval, blob4 = 'get_pattern')
    / sumIf(_sample_interval, blob4 IN ('plan_page', 'audit_page', 'recommend_patterns'))
    AS get_pattern_per_plan
FROM ui_pattern_atlas_mcp
WHERE timestamp > NOW() - INTERVAL '30' DAY
  AND blob3 IN ('tools/call', 'prompts/get')
  AND blob5 != 'notification'
```
