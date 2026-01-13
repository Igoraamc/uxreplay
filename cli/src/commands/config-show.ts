import { formatConfig, loadConfig } from "../config/io";

export async function runConfigShow(_args: unknown) {
  const config = await loadConfig();
  if (!config) {
    console.log("No uxreplay config found. Run `uxreplay setup` to create one.");
    process.exit(4);
  }

  console.log(formatConfig(config));
}
