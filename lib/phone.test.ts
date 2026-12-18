import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizePhone, whatsappLink } from "./phone.ts";

test("ten digits get +91", () => {
  assert.equal(normalizePhone("98765 43210"), "+919876543210");
  assert.equal(normalizePhone("98765-43210"), "+919876543210");
});

test("a leading 0 is dropped", () => {
  assert.equal(normalizePhone("09876543210"), "+919876543210");
});

test("a number with a country code is kept", () => {
  assert.equal(normalizePhone("+44 7700 900123"), "+447700900123");
  assert.equal(normalizePhone("+91 98765 43210"), "+919876543210");
  assert.equal(normalizePhone("919876543210"), "+919876543210");
  assert.equal(normalizePhone("0044 7700 900123"), "+447700900123");
});

test("rubbish is rejected", () => {
  assert.equal(normalizePhone(""), null);
  assert.equal(normalizePhone("abc"), null);
  assert.equal(normalizePhone("12345"), null);
});

test("whatsapp link uses digits only and encodes the message", () => {
  assert.equal(
    whatsappLink("98765 43210", "Hi Asha & co"),
    "https://wa.me/919876543210?text=Hi%20Asha%20%26%20co",
  );
  assert.equal(whatsappLink("nope", "hi"), null);
});
