import {
  DEFAULT_API_KEY_ENV,
  DEFAULT_ARTIFACTS_DIR,
  DEFAULT_MODEL,
  DEFAULT_RUNNER_RUNTIME,
  MODEL_OPTIONS,
  PINNED_MODEL
} from "../config/schema";
import { writeConfig } from "../config/io";
import {
  createPromptInterface,
  promptConfigLocation,
  promptModel,
  promptText
} from "../ui/prompts";
import type { CliArgs } from "../cli-args";

type ValidationValues = {
  configLocation: "user" | "project" | undefined;
  model: string;
  apiKeyEnv: string;
  artifactsDir: string;
  runnerRuntime: string;
};

export async function runSetup(cliArgs: CliArgs) {
  const nonInteractive = Boolean(cliArgs["non-interactive"]);
  let configLocation = resolveConfigLocation(cliArgs.config ?? "user");
  const model = cliArgs.model ?? DEFAULT_MODEL;
  const apiKeyEnv = cliArgs["api-key-env"] ?? DEFAULT_API_KEY_ENV;
  const artifactsDir = cliArgs["artifacts-dir"] ?? DEFAULT_ARTIFACTS_DIR;
  const runnerRuntime = cliArgs["runner-runtime"] ?? DEFAULT_RUNNER_RUNTIME;

  if (nonInteractive) {
    const errors = validateNonInteractive({
      configLocation,
      model,
      apiKeyEnv,
      artifactsDir,
      runnerRuntime
    });

    if (errors.length > 0) {
      console.error("uxreplay setup: missing or invalid values in non-interactive mode:");
      for (const error of errors) {
        console.error(`- ${error}`);
      }
      process.exit(4);
    }

    const configPath = await writeConfig({
      configLocation: configLocation ?? "user",
      model,
      apiKeyEnv,
      artifactsDir,
      runnerRuntime
    });

    printSuccessMessage(configPath, apiKeyEnv);
    return;
  }

  const rl = createPromptInterface();
  try {
    configLocation = await promptConfigLocation(rl, configLocation ?? "user", resolveConfigLocation);
    const selectedModel = await promptModel(rl, model);
    const selectedApiKeyEnv = await promptText(rl, "API key env var name", apiKeyEnv);
    const selectedArtifactsDir = await promptText(rl, "Artifacts directory", artifactsDir);
    const selectedRunnerRuntime = await promptText(rl, "Runner runtime", runnerRuntime);

    const configPath = await writeConfig({
      configLocation,
      model: selectedModel,
      apiKeyEnv: selectedApiKeyEnv,
      artifactsDir: selectedArtifactsDir,
      runnerRuntime: selectedRunnerRuntime
    });

    printSuccessMessage(configPath, selectedApiKeyEnv);
  } finally {
    rl.close();
  }
}

export function resolveConfigLocation(
  value: string | undefined
): "user" | "project" | undefined {
  if (!value) {
    return undefined;
  }

  const normalized = value.trim().toLowerCase();
  if (normalized === "user" || normalized === "u") {
    return "user";
  }
  if (normalized === "project" || normalized === "p") {
    return "project";
  }
  return undefined;
}

function validateNonInteractive(values: ValidationValues) {
  const errors: string[] = [];

  if (!values.configLocation) {
    errors.push("--config must be 'user' or 'project'");
  }
  if (!MODEL_OPTIONS.has(values.model)) {
    errors.push(`--model must be ${DEFAULT_MODEL} or ${PINNED_MODEL}`);
  }
  if (!values.apiKeyEnv) {
    errors.push("--api-key-env is required");
  }
  if (!values.artifactsDir) {
    errors.push("--artifacts-dir is required");
  }
  if (!values.runnerRuntime) {
    errors.push("--runner-runtime is required");
  }

  return errors;
}

function printSuccessMessage(configPath: string, apiKeyEnv: string) {
  console.log(`Config written to ${configPath}`);
  console.log(`Remember to export ${apiKeyEnv}.`);
  console.log("Next: uxreplay config show");
  console.log("Next: uxreplay run ...");
}
