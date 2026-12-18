import { test } from "node:test";
import assert from "node:assert/strict";
import { isFeeDue, feeStatus, classesInCycle } from "./fees.ts";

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

test("works for any cycle length, such as 6", () => {
  assert.equal(isFeeDue(5, 6), false);
  assert.equal(isFeeDue(6, 6), true);
});

test("status is soon with exactly one class left", () => {
  assert.equal(feeStatus(3, 4), "soon");
  assert.equal(feeStatus(2, 4), "ok");
  assert.equal(feeStatus(4, 4), "due");
  assert.equal(feeStatus(9, 4), "due");
});

test("a one-class cycle is never 'soon'", () => {
  assert.equal(feeStatus(0, 1), "ok");
  assert.equal(feeStatus(1, 1), "due");
});

test("opening classes count from day one", () => {
  assert.equal(classesInCycle(3, [], "2026-12-01T00:00:00Z"), 3);
});

test("classes marked after the cycle start are added to the opening count", () => {
  const marks = ["2026-12-02T10:00:00Z", "2026-12-04T10:00:00Z"];
  assert.equal(classesInCycle(3, marks, "2026-12-01T00:00:00Z"), 5);
});

test("classes marked before the cycle started do not count", () => {
  const marks = ["2026-11-20T10:00:00Z", "2026-12-02T10:00:00Z"];
  assert.equal(classesInCycle(0, marks, "2026-12-01T00:00:00Z"), 1);
});

test("a correction can lower the count but it never shows below zero", () => {
  const marks = ["2026-12-02T10:00:00Z"];
  assert.equal(classesInCycle(-1, marks, "2026-12-01T00:00:00Z"), 0);
  assert.equal(classesInCycle(-5, marks, "2026-12-01T00:00:00Z"), 0);
});

test("3 already done plus one new class makes a 4-class cycle due", () => {
  const n = classesInCycle(3, ["2026-12-05T10:00:00Z"], "2026-12-01T00:00:00Z");
  assert.equal(isFeeDue(n, 4), true);
});
