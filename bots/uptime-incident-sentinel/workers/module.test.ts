import { describe, it, expect } from "vitest";
import { selectNextOnCall, formatIncidentSummary } from "./module";

describe("uptime-incident-sentinel module helpers", () => {
  it("selects the next on-call member in rotation", () => {
    const members = ["alice", "bob", "charlie"];
    expect(selectNextOnCall(members, "alice")).toBe("bob");
    expect(selectNextOnCall(members, "charlie")).toBe("alice");
  });

  it("formats an incident summary cleanly", () => {
    const summary = formatIncidentSummary({
      id: "INC-1",
      targetId: "api-health",
      title: "High latency",
      severity: "sev1",
      state: "open",
    });
    expect(summary).toContain("INC-1");
    expect(summary).toContain("sev1");
  });
});
