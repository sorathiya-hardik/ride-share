import { describe, expect, it } from "vitest";
import xss from "xss";
import { SendMessagePayloadSchema } from "@/lib/validators";

describe("chat handler payload and sanitization", () => {
  it("accepts a valid text payload", () => {
    const result = SendMessagePayloadSchema.safeParse({
      joinRequestId: "cm9x7v9z20000f8a1a8f31abc",
      content: "Hello there",
      messageType: "TEXT",
    });

    expect(result.success).toBe(true);
  });

  it("rejects payloads above 1000 chars", () => {
    const result = SendMessagePayloadSchema.safeParse({
      joinRequestId: "cm9x7v9z20000f8a1a8f31abc",
      content: "a".repeat(1001),
      messageType: "TEXT",
    });

    expect(result.success).toBe(false);
  });

  it("strips html from user content", () => {
    const clean = xss("<script>alert(1)</script><b>safe</b>", {
      whiteList: {},
      stripIgnoredTag: true,
    });

    expect(clean).not.toContain("<script>");
    expect(clean).toContain("safe");
  });
});
