import { test } from "node:test";
import assert from "node:assert/strict";

import { isBookLocked } from "../src/lib/locked.ts";

test("premium book with subscriber is not locked", () => {
  const book = { subscriptionRequired: true };
  const user = { isSubscribed: true };
  assert.strictEqual(isBookLocked(book, user), false);
});

test("premium book with basic user is locked", () => {
  const book = { subscriptionRequired: true };
  const user = { isSubscribed: false };
  assert.strictEqual(isBookLocked(book, user), true);
});

test("free book is not locked", () => {
  const book = { subscriptionRequired: false };
  const user = { isSubscribed: false };
  assert.strictEqual(isBookLocked(book, user), false);
});

test("no book gives false", () => {
  const book = null;
  const user = { isSubscribed: false };
  assert.strictEqual(isBookLocked(book, user), false);
});

test("basic user with premium book is locked", () => {
  const book = { subscriptionRequired: true };
  const user = { isSubscribed: false };
  assert.strictEqual(isBookLocked(book, user), true);
});
