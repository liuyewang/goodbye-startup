// Reuse existing Workers logs: fixed event-name aggregates only.
import release from "../docs/observations/2026-12-11-export-release.json" with { type: "json" };

import { plannerEvents } from "../src/plannerEvents.ts";
const event = process.argv[4] ?? "simulation_export_requested";
if (event !== "simulation_export_requested" && !plannerEvents.includes(event))
  throw new Error("Unknown event");
const [fromText, toText] = process.argv.slice(2);
const from = Date.parse(fromText),
  to = Date.parse(toText);
if (!Number.isFinite(from) || !Number.isFinite(to) || from >= to)
  throw new Error("Provide start/end UTC timestamps");
const probeFrom = Date.parse(release.excluded_aggregate_window.from);
const probeTo = Date.parse(release.excluded_aggregate_window.to);
if (
  !Number.isFinite(probeFrom) ||
  !Number.isFinite(probeTo) ||
  probeFrom > probeTo
)
  throw new Error("Invalid release probe window");

const overlaps = from <= probeTo && to >= probeFrom;
// Move away from either boundary so the probe is excluded even if it is inclusive.
const ranges = overlaps
  ? [
      { from, to: probeFrom - 1 },
      { from: probeTo + 1, to },
    ].filter((range) => range.from < range.to)
  : [{ from, to }];

async function query({ from, to }) {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!account || !token)
    throw new Error("Provide existing Cloudflare account/token environment");
  const response = await fetch(
    `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/workers/observability/telemetry/query`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        queryId: "goodbye-export-actions",
        dry: true,
        ignoreSeries: true,
        view: "calculations",
        timeframe: { from, to },
        parameters: {
          calculations: [{ operator: "count", alias: "events" }],
          filters: [
            {
              key: "$workers.scriptName",
              operation: "eq",
              type: "string",
              value: "goodbye-startup-production",
            },
            {
              key: "event",
              operation: "eq",
              type: "string",
              value: event,
            },
          ],
          groupBys: [{ type: "string", value: "event" }],
        },
      }),
      signal: AbortSignal.timeout(15000),
    },
  );
  const result = await response.json();
  if (!response.ok || !result.success)
    throw new Error(`Cloudflare query failed: HTTP ${response.status}`);
  const counts = result.result?.calculations?.find(
    (x) => x.alias === "events",
  )?.aggregates;
  if (!Array.isArray(counts)) throw new Error("Missing aggregate coverage");
  const row = counts.find((entry) => entry.groupKey === event);
  if (row && (!Number.isSafeInteger(row.count) || row.count < 0))
    throw new Error("Invalid event count");
  return row?.count;
}

const counts = await Promise.all(ranges.map(query));
const observed =
  counts.length === 0
    ? null
    : counts.every((count) => count === undefined)
      ? {}
      : { [event]: counts.reduce((sum, count) => sum + (count ?? 0), 0) };

console.log(
  JSON.stringify(
    {
      from: new Date(from).toISOString(),
      to: new Date(to).toISOString(),
      excluded: overlaps
        ? [
            {
              from: new Date(Math.max(from, probeFrom)).toISOString(),
              to: new Date(Math.min(to, probeTo)).toISOString(),
            },
          ]
        : [],
      observed,
    },
    null,
    2,
  ),
);
