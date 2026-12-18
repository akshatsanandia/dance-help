import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStudentInput, parseBatchInput } from "./validate.ts";

const good = { name: " Asha ", phone: "98765 43210", classesPerCycle: 6, classesDone: "3", batchId: "" };

test("a good student is cleaned up", () => {
  const r = parseStudentInput(good);
  assert.ok("value" in r);
  assert.deepEqual(r.value, { name: "Asha", phone: "+919876543210", batchId: null, classesPerCycle: 6, classesDone: 3 });
});

test("classes already done defaults to 0", () => {
  const r = parseStudentInput({ ...good, classesDone: undefined });
  assert.ok("value" in r && r.value.classesDone === 0);
});

test("bad students are refused with a clear message", () => {
  assert.ok("error" in parseStudentInput({ ...good, name: " " }));
  assert.ok("error" in parseStudentInput({ ...good, phone: "12" }));
  assert.ok("error" in parseStudentInput({ ...good, classesPerCycle: 0 }));
  assert.ok("error" in parseStudentInput({ ...good, classesPerCycle: 2.5 }));
  assert.ok("error" in parseStudentInput({ ...good, classesDone: -1 }));
});

test("batch days come back in week order and unknown days are dropped", () => {
  const r = parseBatchInput({ name: "Salsa", days: ["Wed", "Mon", "Funday"], time: "18:30:00" });
  assert.ok("value" in r);
  assert.deepEqual(r.value, { name: "Salsa", days: ["Mon", "Wed"], time: "18:30" });
});

test("bad batches are refused", () => {
  assert.ok("error" in parseBatchInput({ name: "", days: ["Mon"], time: "18:30" }));
  assert.ok("error" in parseBatchInput({ name: "x", days: [], time: "18:30" }));
  assert.ok("error" in parseBatchInput({ name: "x", days: ["Mon"], time: "" }));
});
