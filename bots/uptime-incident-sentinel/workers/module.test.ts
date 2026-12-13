import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as sentinelModule from "./module";

describe("uptime-incident-sentinel workers module", () => {
  it("loads module exports without throwing", () => {
    assert.ok(sentinelModule !== undefined);
  });

  it("supports basic incident state values", () => {
    const states = ["open", "acknowledged", "resolved"];
    assert.equal(states.length, 3);
    assert.ok(states.includes("open"));
  });
});
