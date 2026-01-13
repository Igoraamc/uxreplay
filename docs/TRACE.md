# Trace and artifacts

Each run writes an artifacts folder:

```
<artifacts_dir>/<runId>/
  run.json
  config.json
  spec.json
  trace.jsonl
  summary.md
```

## Trace events

`trace.jsonl` is an append-only JSONL file with these events:

- `run.started`: `{ runId, startedAt, url }`
- `step.started`: `{ step, name }`
- `info`: `{ message }`
- `run.finished`: `{ status, reason, finishedAt, durationMs }`

## Run metadata

`run.json` contains:
- `runId`, `startedAt`, `finishedAt`, `durationMs`
- `status`, `reason`
- `specPath`, `configSource`
- `cliArgs`
- `version`
