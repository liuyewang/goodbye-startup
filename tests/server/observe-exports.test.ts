import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";

const stub = `
  globalThis.fetch = async (_url, request) => {
    const query=JSON.parse(request.body);const {from,to}=query.timeframe; const action=query.parameters.filters.find(x=>x.key==="event").value;
    const count = ["12:48:00.000", "12:49:45.000", "12:51:00.000"]
      .map((time) => Date.parse("2026-12-11T" + time + "Z"))
      .filter((time) => time >= from && time <= to).length;
    return Response.json({ success: true, result: { calculations: [{
      alias: "events", aggregates: count ? [{ groupKey: action, count }] : []
    }] } });
  };
`;

function observe(from: string, to: string, event?: string): unknown {
  return JSON.parse(
    execFileSync(
      process.execPath,
      [
        "--import",
        `data:text/javascript,${encodeURIComponent(stub)}`,
        "scripts/observe-exports.mjs",
        from,
        to,
        ...(event ? [event] : []),
      ],
      {
        encoding: "utf8",
        env: {
          NODE_ENV: "test",
          APP_ENV: "local",
          AI_MODE: "mock",
          AI_DAILY_CALL_LIMIT: "0",
          SITE_ORIGIN: "https://example.test",
          SESSION_SECRET: "test-only",
          DEEPSEEK_MODEL: "deepseek-flash",
          CLOUDFLARE_ACCOUNT_ID: "test-only",
          CLOUDFLARE_API_TOKEN: "test-only",
        },
      },
    ),
  );
}

it("counts events on either side of the recorded probe without counting it", () => {
  expect(observe("2026-12-11T12:47:00Z", "2026-12-11T12:52:00Z")).toMatchObject(
    {
      observed: { simulation_export_requested: 2 },
      excluded: [
        { from: "2026-12-11T12:49:08.283Z", to: "2026-12-11T12:50:17.956Z" },
      ],
    },
  );
});

it("reports no coverage when the entire requested range is a probe window", () => {
  expect(observe("2026-12-11T12:49:35Z", "2026-12-11T12:49:50Z")).toMatchObject(
    { observed: null },
  );
});

it("reads only the specified planner action", () => {
  expect(
    observe("2026-12-11T12:47:00Z", "2026-12-11T12:52:00Z", "price_interest"),
  ).toMatchObject({ observed: { price_interest: 2 } });
});
