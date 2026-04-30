import { describe, it } from "vitest";

describe.skip("chat flow integration", () => {
  it("send/receive messages between creator and passenger", async () => {
    // TODO: spin up Socket.IO test server and assert room broadcast delivery.
  });

  it("loads paginated history and preserves ordering", async () => {
    // TODO: seed >50 messages and assert loadMore merges without duplicates.
  });

  it("emits and clears typing indicators", async () => {
    // TODO: assert typing true/false propagation and auto-clear timeout behavior.
  });

  it("marks read and broadcasts read receipts", async () => {
    // TODO: assert only recipient messages are updated and read receipt payload is emitted.
  });

  it("reconnect rehydrates latest history", async () => {
    // TODO: simulate disconnect/reconnect and assert getChatMessages refresh.
  });
});
