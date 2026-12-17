import { useRef } from "react";
import type { PlannerEvent } from "../../plannerEvents";

// Once per mounted tool. Never queue, retry or attach user input.
export function usePlannerEvent(): (event: PlannerEvent) => void {
  const seen = useRef(new Set<PlannerEvent>());
  return (event) => {
    if (seen.current.has(event)) return;
    seen.current.add(event);
    void send(event);
  };
}
async function send(event: PlannerEvent): Promise<void> {
  try {
    await fetch("/api/planner-event", {
      method: "POST",
      headers: { "X-Planner-Event": event },
      credentials: "omit",
      referrerPolicy: "no-referrer",
      keepalive: true,
    });
  } catch {
    /* The tool also works offline. */
  }
}
