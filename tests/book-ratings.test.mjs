import { test } from "node:test";
import assert from "node:assert/strict";
import { formatBookRating } from "../src/lib/bookRating.ts";

test("no ratings shows 'No ratings yet', not empty brackets", () => {
  assert.equal(formatBookRating({ averageRating: null, totalRating: null }), "No ratings yet");
  assert.equal(formatBookRating({ averageRating: null, totalRating: 0 }), "No ratings yet");
});

test("a book with ratings shows '4.4 (120 ratings)'", () => {
  assert.equal(formatBookRating({ averageRating: 4.4, totalRating: 120 }), "4.4 (120 ratings)");
});

test("the average rating is shown to one decimal place", () => {
  assert.equal(formatBookRating({ averageRating: 4.44, totalRating: 7 }), "4.4 (7 ratings)");
});
