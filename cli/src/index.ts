import mri from "mri";
import { runConfigShow } from "./commands/config-show";
import { runCommand } from "./commands/run";
import { runSetup } from "./commands/setup";
import type { CliArgs } from "./cli-args";

type CommandHandler = (args: CliArgs) => Promise<void>;

type CommandRegistry = {
  [key: string]: CommandHandler | Record<string, CommandHandler>;
};

const args = mri(process.argv.slice(2), {
  boolean: ["non-interactive", "ci", "debug"],
  string: [
    "config",
    "model",
    "api-key-env",
    "artifacts-dir",
    "runner-runtime",
    "spec",
    "out"
  ],
  alias: {
    c: "config"
  }
});

const commands: CommandRegistry = {
  setup: runSetup,
  run: runCommand,
  config: {
    show: runConfigShow
  }
};

const [command, subcommand] = args._;

if (!command) {
  printHelp();
  process.exit(1);
}

try {
  await dispatchCommand(command, subcommand, args);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}

async function dispatchCommand(
  command: string,
  subcommand: string | undefined,
  cliArgs: CliArgs
) {
  const handler = commands[command];
  if (!handler) {
    printHelp();
    process.exit(1);
  }

  if (typeof handler === "function") {
    await handler(cliArgs);
    return;
  }

  if (!subcommand || !handler[subcommand]) {
    printHelp();
    process.exit(1);
  }

  await handler[subcommand](cliArgs);
}

function printHelp() {
  console.log("uxreplay <command>");
  console.log("");
  console.log("Commands:");
  console.log("  setup                   Interactive setup wizard");
  console.log("  setup --non-interactive  Configure via flags");
  console.log("  run --spec <path>        Run a UX replay spec");
  console.log("  config show              Show resolved config");
}
