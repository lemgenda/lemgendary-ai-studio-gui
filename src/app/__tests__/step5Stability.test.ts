import { describe, expect, it } from "vitest";
import { derivePipelineProgress } from "../pipelineProgress";
import { PipelineEvent } from "../../api/types";

function step5Event(message: string, status: PipelineEvent["status"], offsetMs: number): PipelineEvent {
  return {
    step_number: 5,
    total_steps: 7,
    step_name: "Dependency Audit & Upgrades",
    status,
    message,
    timestamp: new Date(1_700_000_000_000 + offsetMs).toISOString(),
  };
}

describe("Step 5 state stability", () => {
  it("stays RUNNING across all intermediate success/warning events until isRunning becomes false", () => {
    const run = { scope: 5 as const, startedAt: new Date(1_700_000_000_000).toISOString() };
    const stream: PipelineEvent[] = [
      step5Event("Auditing outdated packages and applying safe upgrades bottom-up...", "info", 100),
      step5Event("proj-a npm dependencies are up to date.", "success", 200),
      step5Event("proj-a dependencies are up to date (55 packages).", "success", 300),
      step5Event("Blocked: flatbuffers 25.12.19 -> 26.12.11", "warning", 400),
      step5Event("proj-b: Manifest requirements.txt updated and synced.", "success", 500),
      step5Event("proj-c npm dependencies are up to date.", "success", 600),
      step5Event("Upgrades applied. Synchronizing manifests and changelogs...", "info", 700),
    ];

    for (let i = 1; i <= stream.length; i++) {
      const progress = derivePipelineProgress(stream.slice(0, i), run, true, 7);
      expect(progress.activeStep).toBe(5);
      expect(progress.states[4]).toBe("run");
    }

    const doneStream = [
      ...stream,
      step5Event("All project dependencies upgraded across all 6 managed project(s).", "success", 800),
    ];
    const finished = derivePipelineProgress(doneStream, run, false, 7);
    expect(finished.activeStep).toBe(0);
    expect(finished.states[4]).toBe("done");
  });
});
