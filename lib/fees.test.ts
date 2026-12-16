import { test } from "node:test";
import assert from "node:assert/strict";
import { isFeeDue } from "./fees.ts";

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
