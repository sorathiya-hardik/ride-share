import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/session", () => ({
  verifySession: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    joinRequest: { findUnique: vi.fn() },
    chatMessage: {
      findMany: vi.fn(),
      count: vi.fn(),
      updateMany: vi.fn(),
    },
  },
}));

import { verifySession } from "@/lib/session";
import { getChatMessages, getUnreadMessageCount } from "@/lib/actions/chat.actions";

describe("chat actions auth guards", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns unauthorized when session check fails", async () => {
    vi.mocked(verifySession).mockRejectedValue(new Error("unauthorized"));

    const result = await getChatMessages("cm9x7v9z20000f8a1a8f31abc");

    expect(result.success).toBe(false);
    expect(result.error).toBe("Unauthorized");
  });

  it("returns unauthorized for unread count when session check fails", async () => {
    vi.mocked(verifySession).mockRejectedValue(new Error("unauthorized"));

    const result = await getUnreadMessageCount("cm9x7v9z20000f8a1a8f31abc");

    expect(result.success).toBe(false);
    expect(result.error).toBe("Unauthorized");
  });
});
