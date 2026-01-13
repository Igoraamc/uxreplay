export type Config = {
  provider: "anthropic";
  model: string;
  api_key_env: string;
  artifacts_dir: string;
  runner_runtime: string;
};

export type SetupConfig = {
  configLocation: "user" | "project";
  model: string;
  apiKeyEnv: string;
  artifactsDir: string;
  runnerRuntime: string;
};

export const DEFAULT_MODEL = "claude-sonnet-4-5";
export const PINNED_MODEL = "claude-sonnet-4-5-20250929";
export const MODEL_OPTIONS = new Set([DEFAULT_MODEL, PINNED_MODEL]);
export const DEFAULT_API_KEY_ENV = "ANTHROPIC_API_KEY";
export const DEFAULT_ARTIFACTS_DIR = ".runs";
export const DEFAULT_RUNNER_RUNTIME = "node";

export function createDefaultConfig(): Config {
  return {
    provider: "anthropic",
    model: DEFAULT_MODEL,
    api_key_env: DEFAULT_API_KEY_ENV,
    artifacts_dir: DEFAULT_ARTIFACTS_DIR,
    runner_runtime: DEFAULT_RUNNER_RUNTIME
  };
}
