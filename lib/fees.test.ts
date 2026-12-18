import { test } from "node:test";
import assert from "node:assert/strict";
import { isFeeDue, classesSincePayment, latestPayment } from "./fees.ts";

test("fee is not due before the cycle is complete", () => {
  assert.equal(isFeeDue(0, 8), false);
  assert.equal(isFeeDue(7, 8), false);
});

test("fee is due exactly when the cycle is reached", () => {
  assert.equal(isFeeDue(8, 8), true);
});

test("fee is due when attended exceeds the cycle", () => {
  assert.equal(isFeeDue(12, 8), true);
});

test("with no payment, every class counts", () => {
  assert.equal(classesSincePayment(["2026-12-01T10:00:00Z", "2026-12-03T10:00:00Z"], null), 2);
});

test("just paid: earlier classes no longer count", () => {
  const marks = ["2026-12-01T10:00:00Z", "2026-12-03T10:00:00Z", "2026-12-05T10:00:00Z", "2026-12-08T10:00:00Z"];
  assert.equal(classesSincePayment(marks, "2026-12-08T12:00:00Z"), 0);
  assert.equal(isFeeDue(classesSincePayment(marks, "2026-12-08T12:00:00Z"), 4), false);
});

test("mid-cycle after a payment", () => {
  const marks = ["2026-12-01T10:00:00Z", "2026-12-10T10:00:00Z", "2026-12-12T10:00:00Z"];
  assert.equal(classesSincePayment(marks, "2026-12-05T00:00:00Z"), 2);
});

test("fee due again once a full cycle follows the last payment", () => {
  const marks = ["2026-12-06T10:00:00Z", "2026-12-08T10:00:00Z", "2026-12-10T10:00:00Z", "2026-12-12T10:00:00Z"];
  const n = classesSincePayment(marks, "2026-12-05T00:00:00Z");
  assert.equal(isFeeDue(n, 4), true);
});

test("latestPayment picks the newest and handles none", () => {
  assert.equal(latestPayment([]), null);
  assert.equal(
    latestPayment(["2026-11-01T00:00:00Z", "2026-12-01T00:00:00Z", "2026-10-01T00:00:00Z"]),
    "2026-12-01T00:00:00Z",
  );
});
