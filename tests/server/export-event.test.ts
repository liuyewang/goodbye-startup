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
