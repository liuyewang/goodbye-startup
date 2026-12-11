// Reuse existing Workers logs: fixed event-name aggregates only.
const [fromText, toText] = process.argv.slice(2);
const from = Date.parse(fromText),
  to = Date.parse(toText);
if (!Number.isFinite(from) || !Number.isFinite(to) || from >= to)
  throw new Error("Provide start/end UTC timestamps");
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
            value: "simulation_export_requested",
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
console.log(
  JSON.stringify(
    {
      from: new Date(from).toISOString(),
      to: new Date(to).toISOString(),
      observed: Object.fromEntries(counts.map((x) => [x.groupKey, x.count])),
    },
    null,
    2,
  ),
);
