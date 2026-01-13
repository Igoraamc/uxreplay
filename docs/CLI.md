# CLI

## Commands

### `uxreplay setup`

Interactive wizard to create a TOML config. See `docs/CONFIG.md` for fields.

### `uxreplay config show`

Prints the effective config using project config first, then user config.

### `uxreplay run`

Runs a spec and creates an artifacts folder with trace output.

```
uxreplay run --spec <path> [--out <dir>] [--ci] [--debug]
```

Flags:
- `--spec` (required): path to a JSON spec file.
- `--out`: override the artifacts directory.
- `--ci`: minimal console output suitable for CI logs.
- `--debug`: emit extra console output.

Exit codes:
- `0`: run skipped (runner not implemented yet).
- `4`: invalid spec or config.
- `3`: unexpected runtime error.
