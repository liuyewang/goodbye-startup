import { it, expect, vi, afterEach } from "vitest";
import { recordExportAction } from "../../src/features/simulator/export-event";
afterEach(() => vi.unstubAllGlobals());
it("records an export button action without sending local simulation data", async () => {
  const fetcher = vi.fn().mockResolvedValue(new Response());
  vi.stubGlobal("fetch", fetcher);
  await recordExportAction();
  expect(fetcher).toHaveBeenCalledWith("/api/export-event", {
    method: "POST",
    credentials: "same-origin",
    keepalive: true,
  });
});
it("leaves local download usable when the event request fails", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
  await expect(recordExportAction()).resolves.toBeUndefined();
});
