import { test } from "node:test";
import assert from "node:assert/strict";
import { toCsv } from "./csv.ts";

test("quotes commas and quotes", () => {
  assert.equal(toCsv(["a", "b"], [["x,y", 'say "hi"']]), 'a,b\r\n"x,y","say ""hi"""\r\n');
});

test("blocks spreadsheet formulas", () => {
  assert.equal(toCsv(["n"], [["=SUM(A1)"]]), "n\r\n'=SUM(A1)\r\n");
});

test("numbers and blanks pass through", () => {
  assert.equal(toCsv(["n", "m"], [[4, null]]), "n,m\r\n4,\r\n");
});

test("phone numbers with a plus sign are kept as typed", () => {
  assert.equal(toCsv(["p"], [["+919876543210"]]), "p\r\n+919876543210\r\n");
});

test("other cells starting with + are still blocked", () => {
  assert.equal(toCsv(["p"], [["+SUM(A1)"]]), "p\r\n'+SUM(A1)\r\n");
});
