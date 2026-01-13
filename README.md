# uxreplay

uxreplay is an open-source workspace for building a reliable UX replay stack.
It hosts a CLI, runtime services, and provider integrations in a single Bun
monorepo, ready for implementation.

## Workspace layout

- `cli/` CLI entrypoint package.
- `runner/` Headless replay runner.
- `packages/core/` Shared domain logic.
- `packages/provider-anthropic/` Anthropic provider integration.
- `services/api/` API service.
- `examples/` Usage examples.
- `docs/` Project documentation.

## Getting started

```bash
bun install
bun run typecheck
```
