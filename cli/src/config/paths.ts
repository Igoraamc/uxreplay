import { homedir } from "os";
import path from "path";

export const CONFIG_FILENAME = "uxreplay.config.toml";

export function userConfigPath() {
  return path.join(homedir(), ".config", "uxreplay", "config.toml");
}

export function projectConfigPath() {
  return path.resolve(CONFIG_FILENAME);
}
