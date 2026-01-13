import { existsSync } from "fs";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { parse, stringify } from "smol-toml";
import {
  DEFAULT_API_KEY_ENV,
  DEFAULT_ARTIFACTS_DIR,
  DEFAULT_MODEL,
  DEFAULT_RUNNER_RUNTIME,
  type Config,
  type SetupConfig
} from "./schema";
import { projectConfigPath, userConfigPath } from "./paths";

export async function writeConfig(setup: SetupConfig) {
  const config: Config = {
    provider: "anthropic",
    model: setup.model,
    api_key_env: setup.apiKeyEnv,
    artifacts_dir: setup.artifactsDir,
    runner_runtime: setup.runnerRuntime
  };

  const targetPath =
    setup.configLocation === "user" ? userConfigPath() : projectConfigPath();

  await mkdir(path.dirname(targetPath), { recursive: true });
  await writeFile(targetPath, stringify(config));

  return targetPath;
}

export async function loadConfig(): Promise<Config | null> {
  const projectPath = projectConfigPath();
  if (existsSync(projectPath)) {
    return parseConfig(projectPath);
  }

  const userPath = userConfigPath();
  if (existsSync(userPath)) {
    return parseConfig(userPath);
  }

  return null;
}

export async function parseConfig(configPath: string): Promise<Config> {
  const raw = await readFile(configPath, "utf-8");
  const parsed = parse(raw) as Partial<Config>;

  return {
    provider: parsed.provider ?? "anthropic",
    model: parsed.model ?? DEFAULT_MODEL,
    api_key_env: parsed.api_key_env ?? DEFAULT_API_KEY_ENV,
    artifacts_dir: parsed.artifacts_dir ?? DEFAULT_ARTIFACTS_DIR,
    runner_runtime: parsed.runner_runtime ?? DEFAULT_RUNNER_RUNTIME
  };
}

export function formatConfig(config: Config) {
  return stringify(config).trim();
}
