export type CliArgs = {
  _: string[];
  "non-interactive"?: boolean;
  ci?: boolean;
  debug?: boolean;
  config?: string;
  model?: string;
  "api-key-env"?: string;
  "artifacts-dir"?: string;
  "runner-runtime"?: string;
  spec?: string;
  out?: string;
};
