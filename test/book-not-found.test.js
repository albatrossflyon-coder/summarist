import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const pageFile = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "src",
  "app",
  "book",
  "[id]",
  "page.tsx"
);
const source = fs.readFileSync(pageFile, "utf8");

// Read the balanced block that follows a marker such as "if (!book)".
function blockAfter(src, marker) {
  const start = src.indexOf(marker);
  assert.notEqual(start, -1, `${marker} is not in the page`);
  const brace = src.indexOf("{", start);
  const semi = src.indexOf(";", start);
  if (brace === -1 || (semi !== -1 && semi < brace)) return src.slice(start, semi + 1);
  let depth = 1;
  let quote = null;
  for (let i = brace + 1; i < src.length; i++) {
    const ch = src[i];
    if (quote !== null) {
      if (ch === quote && src[i - 1] !== "\\") quote = null;
    } else if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  assert.fail(`could not read the block after ${marker}`);
}

// Pull the body of the first useEffect callback out of the page source so its
// loading behaviour can be run with a stubbed getBookById, without React.
function effectBody(src) {
  const marker = "useEffect(() => {";
  const start = src.indexOf(marker);
  assert.notEqual(start, -1, "BookPage has no useEffect");
  let depth = 1;
  let quote = null;
  for (let i = start + marker.length; i < src.length; i++) {
    const ch = src[i];
    if (quote !== null) {
      if (ch === quote && src[i - 1] !== "\\") quote = null;
    } else if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) return src.slice(start + marker.length, i);
    }
  }
  assert.fail("could not read the useEffect body");
}

function runEffect(getBookById) {
  const state = { book: undefined, loading: true, saved: false };
  const run = new Function(
    "id", "user", "router", "getBookById", "getDoc", "doc", "db",
    "setBook", "setLoading", "setSaved",
    effectBody(source)
  );
  run(
    "book-1",
    { uid: "user-1" },
    { push() {} },
    getBookById,
    () => Promise.resolve({ exists: () => false }),
    () => ({}),
    {},
    (value) => { state.book = value; },
    (value) => { state.loading = value; },
    (value) => { state.saved = value; }
  );
  return state;
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

test("a missing book shows the sidebar, Book not found and a link to /for-you", () => {
  const notFound = blockAfter(source, "if (!book)");
  assert.match(notFound, /<Sidebar/, "the sidebar is not shown for a missing book");
  assert.match(notFound, /Book not found/, "there is no Book not found message");
  assert.match(notFound, /href=["']\/for-you["']/, "there is no link to /for-you, the page opened after sign-in");
});

test("a null getBookById ends loading with no book", async () => {
  const state = runEffect(() => Promise.resolve(null));
  await tick();
  assert.equal(state.loading, false, "loading did not end for a null book");
  assert.equal(state.book, null);
});

test("a rejected getBookById ends loading too", async () => {
  const state = runEffect(() => Promise.reject(new Error("network down")));
  await tick();
  assert.equal(state.loading, false, "loading never ends when the call throws");
});
