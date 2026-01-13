import { existsSync } from "fs";
import { readFile, writeFile } from "fs/promises";
import path from "path";
import {
  appendTraceEvent,
  createRunDir,
  generateRunId,
  traceFilePath,
  type InfoEvent,
  type RunFinishedEvent,
  type RunStartedEvent,
  type StepStartedEvent
} from "@igoraamc/uxreplay-core";
import type { CliArgs } from "../cli-args";
import { loadConfigWithSource } from "../config/io";
import { createDefaultConfig } from "../config/schema";

type RunSpec = {
  start: {
    url: string;
  };
  flow: {
    instruction: string;
  };
  goal?: {
    assertions?: unknown;
  };
};

type RunMetadata = {
  runId: string;
  status: "skipped";
  reason: "runner_not_implemented";
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  specPath: string;
  configSource: "project" | "user" | "default";
  cliArgs: {
    spec: string;
    out?: string;
    ci: boolean;
    debug: boolean;
  };
  version: string;
};

export async function runCommand(cliArgs: CliArgs) {
  try {
    const { specPath, outDir, ci, debug } = normalizeRunArgs(cliArgs);

    if (!specPath) {
      console.error("uxreplay run: --spec is required");
      process.exit(4);
    }

    if (!existsSync(specPath)) {
      console.error(`uxreplay run: spec not found at ${specPath}`);
      process.exit(4);
    }

    const spec = await readSpec(specPath);
    const errors = validateSpec(spec);
    if (errors.length > 0) {
      console.error("uxreplay run: invalid spec:");
      for (const error of errors) {
        console.error(`- ${error}`);
      }
      process.exit(4);
    }

    const { config, source } = await resolveEffectiveConfig(outDir);
    const runId = generateRunId();
    const runDir = await createRunDir(config.artifacts_dir, runId);
    const tracePath = traceFilePath(runDir);

    const startedAt = new Date();

    await writeFile(path.join(runDir, "config.json"), JSON.stringify(config, null, 2));
    await writeFile(path.join(runDir, "spec.json"), JSON.stringify(spec, null, 2));

    await appendTraceEvent(tracePath, createRunStartedEvent(runId, startedAt, spec.start.url));
    await appendTraceEvent(tracePath, createStepStartedEvent());
    await appendTraceEvent(tracePath, createInfoEvent("Runner not implemented yet"));

    const finishedAt = new Date();
    const durationMs = finishedAt.getTime() - startedAt.getTime();

    await appendTraceEvent(
      tracePath,
      createRunFinishedEvent(finishedAt, durationMs)
    );

    const metadata = buildRunMetadata({
      runId,
      startedAt,
      finishedAt,
      durationMs,
      specPath,
      configSource: source,
      cliArgs: {
        spec: specPath,
        out: outDir ?? undefined,
        ci,
        debug
      }
    });

    await writeFile(path.join(runDir, "run.json"), JSON.stringify(metadata, null, 2));
    await writeFile(path.join(runDir, "summary.md"), buildSummary(metadata, spec, runDir));

    logOutput({ runDir, ci, debug });
    process.exit(0);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(3);
  }
}

function normalizeRunArgs(cliArgs: CliArgs) {
  const specPath = cliArgs.spec ? path.resolve(cliArgs.spec) : null;
  const outDir = cliArgs.out ? path.resolve(cliArgs.out) : null;
  const ci = Boolean(cliArgs.ci);
  const debug = Boolean(cliArgs.debug);

  return { specPath, outDir, ci, debug };
}

async function resolveEffectiveConfig(outDir: string | null) {
  const loaded = await loadConfigWithSource();
  const baseConfig = loaded?.config ?? createDefaultConfig();
  const config = {
    ...baseConfig,
    artifacts_dir: outDir ?? baseConfig.artifacts_dir
  };

  return { config, source: loaded?.source ?? "default" };
}

async function readSpec(specPath: string) {
  const raw = await readFile(specPath, "utf-8");
  return JSON.parse(raw) as RunSpec;
}

function validateSpec(spec: RunSpec) {
  const errors: string[] = [];

  if (!spec.start || typeof spec.start.url !== "string" || !spec.start.url.trim()) {
    errors.push("start.url must be a non-empty string");
  }

  if (!spec.flow || typeof spec.flow.instruction !== "string" || !spec.flow.instruction.trim()) {
    errors.push("flow.instruction must be a non-empty string");
  }

  if (spec.goal?.assertions !== undefined && !Array.isArray(spec.goal.assertions)) {
    errors.push("goal.assertions must be an array when provided");
  }

  return errors;
}

function createRunStartedEvent(runId: string, startedAt: Date, url: string): RunStartedEvent {
  return {
    type: "run.started",
    runId,
    startedAt: startedAt.toISOString(),
    url
  };
}

function createStepStartedEvent(): StepStartedEvent {
  return {
    type: "step.started",
    step: 1,
    name: "bootstrap"
  };
}

function createInfoEvent(message: string): InfoEvent {
  return {
    type: "info",
    message
  };
}

function createRunFinishedEvent(finishedAt: Date, durationMs: number): RunFinishedEvent {
  return {
    type: "run.finished",
    status: "skipped",
    reason: "runner_not_implemented",
    finishedAt: finishedAt.toISOString(),
    durationMs
  };
}

function buildRunMetadata(params: {
  runId: string;
  startedAt: Date;
  finishedAt: Date;
  durationMs: number;
  specPath: string;
  configSource: "project" | "user" | "default";
  cliArgs: RunMetadata["cliArgs"];
}) {
  return {
    runId: params.runId,
    status: "skipped",
    reason: "runner_not_implemented",
    startedAt: params.startedAt.toISOString(),
    finishedAt: params.finishedAt.toISOString(),
    durationMs: params.durationMs,
    specPath: params.specPath,
    configSource: params.configSource,
    cliArgs: params.cliArgs,
    version: "0.0.1"
  } satisfies RunMetadata;
}

function buildSummary(metadata: RunMetadata, spec: RunSpec, runDir: string) {
  return [
    "# uxreplay run summary",
    "",
    `- Run ID: ${metadata.runId}`,
    `- Status: ${metadata.status} (${metadata.reason})`,
    `- Started: ${metadata.startedAt}`,
    `- URL: ${spec.start.url}`,
    `- Instruction: ${spec.flow.instruction}`,
    `- Artifacts: ${runDir}`,
    ""
  ].join("\n");
}

function logOutput({ runDir, ci, debug }: { runDir: string; ci: boolean; debug: boolean }) {
  if (ci) {
    console.log(`Artifacts: ${runDir}`);
    console.log("Status: skipped (runner_not_implemented)");
    return;
  }

  console.log("Run skipped: runner not implemented yet.");
  if (debug) {
    console.log(`Artifacts directory: ${runDir}`);
  }
  console.log(`Artifacts: ${runDir}`);
}
