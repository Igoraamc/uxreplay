# uxreplay configuration

uxreplay stores configuration in TOML. The CLI reads project config first and
falls back to user config.

## Config locations

- Project: `./uxreplay.config.toml`
- User: `~/.config/uxreplay/config.toml`

## Resolution order

1. Project config if present
2. User config if present

## Fields

- `provider` (string): provider slug. Current value: `anthropic`.
- `model` (string): Anthropic model name. Defaults to `claude-sonnet-4-5`.
- `api_key_env` (string): environment variable for the API key. Defaults to `ANTHROPIC_API_KEY`.
- `artifacts_dir` (string): directory for run artifacts. Defaults to `.runs`.
- `runner_runtime` (string): runtime used by the runner. Defaults to `node`.

## Example

```toml
provider = "anthropic"
model = "claude-sonnet-4-5"
api_key_env = "ANTHROPIC_API_KEY"
artifacts_dir = ".runs"
runner_runtime = "node"
```
