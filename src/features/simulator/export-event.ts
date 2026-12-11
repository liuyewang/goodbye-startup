/** Best-effort button action only: no transcript, identifier or download payload. */
export async function recordExportAction(): Promise<void> {
  try {
    await fetch("/api/export-event", {
      method: "POST",
      credentials: "same-origin",
      keepalive: true,
    });
  } catch {
    // Offline/blocked telemetry never prevents a local export.
  }
}
