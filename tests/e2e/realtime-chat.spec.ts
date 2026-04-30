import { test } from "@playwright/test";

test.describe.skip("realtime chat negotiation", () => {
  test("two users can exchange messages in real time", async () => {
    // TODO: log in as creator/passenger and verify chat panel sync.
  });

  test("counter-offer accept flow updates status and timeline", async () => {
    // TODO: send counter-offer, accept from other user, assert status update + system message.
  });

  test("counter-offer reject flow shows rejection outcome", async () => {
    // TODO: send counter-offer, reject from other user, assert rejection system message.
  });

  test("unread badge increments and clears on open", async () => {
    // TODO: send background message and verify unread badge lifecycle.
  });
});
