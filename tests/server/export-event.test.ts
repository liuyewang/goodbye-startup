import { it, expect, vi, afterEach } from "vitest";
const { limiter } = vi.hoisted(() => ({
  limiter: vi.fn().mockResolvedValue({ success: true }),
}));
vi.mock("cloudflare:workers", () => ({
  env: {
    APP_ENV: "production",
    SITE_ORIGIN: "https://goodbye.help",
    DB: {},
    SESSION_SECRET: "test-only-secret-32-characters-minimum",
    AI_RATE_LIMITER: { limit: limiter },
  },
}));
import { handle } from "../../src/server/http/api";
import { issueSession } from "../../src/server/http/session";
afterEach(() => vi.restoreAllMocks());
async function request(body?: string, origin = "https://goodbye.help") {
  const cookie = await issueSession("test-only-secret-32-characters-minimum");
  return new Request("https://goodbye.help/api/export-event", {
    method: "POST",
    headers: { Origin: origin, Cookie: `gs_session=${cookie}` },
    body,
  });
}
it("accepts empty same-origin authenticated action and logs only a fixed event", async () => {
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  const response = await handle(await request(), "export");
  expect(response.status).toBe(200);
  expect(log).toHaveBeenCalledWith({ event: "simulation_export_requested" });
});
it("rejects content, cross-origin requests and missing sessions", async () => {
  expect(
    (await handle(await request("private transcript"), "export")).status,
  ).toBe(400);
  expect(
    (await handle(await request(undefined, "https://evil.test"), "export"))
      .status,
  ).toBe(403);
  expect(
    (
      await handle(
        new Request("https://goodbye.help/api/export-event", {
          method: "POST",
          headers: { Origin: "https://goodbye.help" },
        }),
        "export",
      )
    ).status,
  ).toBe(401);
});
it("enforces the existing edge limiter without making model calls", async () => {
  limiter.mockResolvedValueOnce({ success: false });
  expect((await handle(await request(), "export")).status).toBe(429);
});

it("accepts an empty forwarded stream", async () => {
  const original = await request();
  const forwarded = new Request(original.url, {
    method: "POST",
    headers: original.headers,
    body: "",
  });
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  expect((await handle(forwarded, "export")).status).toBe(200);
  expect(log).toHaveBeenCalledWith({ event: "simulation_export_requested" });
});
it("accepts only fixed planner events without a session or business data", async () => {
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  const send = (
    name: string,
    body?: string,
    origin = "https://goodbye.help",
    suffix = "",
  ) =>
    handle(
      new Request("https://goodbye.help/api/planner-event" + suffix, {
        method: "POST",
        headers: { "X-Planner-Event": name, Origin: origin },
        body,
      }),
      "planner",
    );
  expect((await send("price_started")).status).toBe(200);
  expect(log).toHaveBeenCalledWith({ event: "price_started" });
  expect((await send("price_100")).status).toBe(400);
  expect((await send("price_interest", "private")).status).toBe(400);
  expect(
    (await send("price_interest", undefined, undefined, "?x=1")).status,
  ).toBe(400);
  expect(
    (await send("price_interest", undefined, "https://evil.test")).status,
  ).toBe(403);
  limiter.mockResolvedValueOnce({ success: false });
  expect((await send("price_completed")).status).toBe(429);
  expect(log).toHaveBeenCalledTimes(1);
});
