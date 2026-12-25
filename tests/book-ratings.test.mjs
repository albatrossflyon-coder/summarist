import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The book page is a client component full of hooks, so it cannot be rendered
// here without a browser. Instead this reads the ratings <span> straight out of
// the page and renders it the way React does: literal text stays, and each
// {expression} is evaluated with a stand-in book object.
const here = path.dirname(fileURLToPath(import.meta.url));
const pagePath = path.join(here, "..", "src", "app", "book", "[id]", "page.tsx");
const src = fs.readFileSync(pagePath, "utf8");

function ratingsSpan() {
  const star = src.indexOf("<BsStarFill />");
  assert.ok(star !== -1, "the star icon is gone from the book page");
  const start = src.indexOf("<span>", star);
  const end = src.indexOf("</span>", start);
  assert.ok(start !== -1 && end !== -1, "no ratings span after the star icon");
  return src.slice(start + "<span>".length, end);
}

const span = ratingsSpan();

function render(book) {
  let out = "";
  let i = 0;
  while (i < span.length) {
    if (span[i] !== "{") {
      out += span[i++];
      continue;
    }
    let depth = 0;
    let j = i;
    for (; j < span.length; j++) {
      if (span[j] === "{") depth++;
      else if (span[j] === "}" && --depth === 0) break;
    }
    const expr = span.slice(i + 1, j);
    const value = new Function("book", `return (${expr});`)(book);
    // React draws strings and numbers, and nothing for null, undefined or booleans.
    if (value !== null && value !== undefined && typeof value !== "boolean") out += String(value);
    i = j + 1;
  }
  return out;
}

test("no ratings shows 'No ratings yet', not empty brackets", () => {
  const text = render({ averageRating: null, totalRating: null });
  assert.equal(text, "No ratings yet", `both values null rendered "${text}"`);
});

test("a book with ratings shows '4.4 (120 ratings)'", () => {
  const text = render({ averageRating: 4.4, totalRating: 120 });
  assert.equal(text, "4.4 (120 ratings)");
});
