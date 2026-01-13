import { appendFile } from "fs/promises";
import type { TraceEvent } from "./events";

export async function appendTraceEvent(tracePath: string, event: TraceEvent) {
  const line = `${JSON.stringify(event)}\n`;
  await appendFile(tracePath, line, "utf-8");
}
