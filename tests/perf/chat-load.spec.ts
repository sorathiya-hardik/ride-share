import { describe, it } from "vitest";

describe.skip("chat load benchmark", () => {
  it("supports 100 concurrent sockets with acceptable throughput", async () => {
    // TODO: create 100 socket clients across multiple rooms, publish fixed message volume,
    // and record delivery latency + error rate metrics for CI reports.
  });
});
