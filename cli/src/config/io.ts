import { existsSync } from "fs";
import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { parse, stringify } from "smol-toml";
import {
  DEFAULT_API_KEY_ENV,
  DEFAULT_ARTIFACTS_DIR,
  DEFAULT_MODEL,
  DEFAULT_RUNNER_RUNTIME,
  createDefaultConfig,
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

export type ConfigSource = "project" | "user" | "default";

export async function loadConfig(): Promise<Config | null> {
  const loaded = await loadConfigWithSource();
  return loaded ? loaded.config : null;
}

export async function loadConfigWithSource(): Promise<
  { config: Config; source: ConfigSource } | null
> {
  const projectPath = projectConfigPath();
  if (existsSync(projectPath)) {
    return { config: await parseConfig(projectPath), source: "project" };
  }

  const userPath = userConfigPath();
  if (existsSync(userPath)) {
    return { config: await parseConfig(userPath), source: "user" };
  }

  return null;
}

export async function parseConfig(configPath: string): Promise<Config> {
  const raw = await readFile(configPath, "utf-8");
  const parsed = parse(raw) as Partial<Config>;

  const defaults = createDefaultConfig();

  return {
    provider: parsed.provider ?? defaults.provider,
    model: parsed.model ?? defaults.model,
    api_key_env: parsed.api_key_env ?? defaults.api_key_env,
    artifacts_dir: parsed.artifacts_dir ?? defaults.artifacts_dir,
    runner_runtime: parsed.runner_runtime ?? defaults.runner_runtime
  };
}

export function formatConfig(config: Config) {
  return stringify(config).trim();
}
