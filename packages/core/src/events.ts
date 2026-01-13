export type RunStartedEvent = {
  type: "run.started";
  runId: string;
  startedAt: string;
  url: string;
};

export type StepStartedEvent = {
  type: "step.started";
  step: number;
  name: string;
};

export type InfoEvent = {
  type: "info";
  message: string;
};

export type RunFinishedEvent = {
  type: "run.finished";
  status: "skipped";
  reason: "runner_not_implemented";
  finishedAt: string;
  durationMs: number;
};

export type TraceEvent =
  | RunStartedEvent
  | StepStartedEvent
  | InfoEvent
  | RunFinishedEvent;
