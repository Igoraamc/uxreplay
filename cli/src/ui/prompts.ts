import { stdin as input, stdout as output } from "process";
import readline from "readline/promises";
import { DEFAULT_MODEL, MODEL_OPTIONS, PINNED_MODEL } from "../config/schema";

export type ReadlineInterface = ReturnType<typeof readline.createInterface>;

export function createPromptInterface() {
  return readline.createInterface({ input, output });
}

export async function promptConfigLocation(
  rl: ReadlineInterface,
  defaultValue: "user" | "project",
  resolveLocation: (value: string) => "user" | "project" | undefined
) {
  while (true) {
    const answer = await promptText(rl, "Config location (user/project)", defaultValue);
    const resolved = resolveLocation(answer);
    if (resolved) {
      return resolved;
    }
    console.log("Please enter 'user' or 'project'.");
  }
}

export async function promptModel(rl: ReadlineInterface, defaultValue: string) {
  while (true) {
    const answer = await promptText(
      rl,
      `Default model (${DEFAULT_MODEL} or ${PINNED_MODEL})`,
      defaultValue
    );
    if (MODEL_OPTIONS.has(answer)) {
      return answer;
    }
    console.log(`Please choose ${DEFAULT_MODEL} or ${PINNED_MODEL}.`);
  }
}

export async function promptText(
  rl: ReadlineInterface,
  label: string,
  defaultValue?: string
) {
  const suffix = defaultValue ? ` [${defaultValue}]` : "";
  const answer = await rl.question(`${label}${suffix}: `);
  const trimmed = answer.trim();
  if (!trimmed && defaultValue !== undefined) {
    return defaultValue;
  }
  return trimmed;
}
