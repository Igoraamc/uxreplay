import { mkdir } from "fs/promises";
import path from "path";

export async function createRunDir(baseDir: string, runId: string) {
  const runDir = path.resolve(baseDir, runId);
  await mkdir(runDir, { recursive: true });
  return runDir;
}

export function traceFilePath(runDir: string) {
  return path.join(runDir, "trace.jsonl");
}
