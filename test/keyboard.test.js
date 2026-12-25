import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const NON_BUTTON_TAGS = new Set(["li", "span", "div", "p"]);

function collectTsx(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectTsx(full));
    else if (entry.name.endsWith(".tsx")) out.push(full);
  }
  return out;
}

// Returns the full opening-tag text for the tag starting at `start`,
// correctly skipping over {} blocks and string literals so that the ">"
// that closes an arrow-function body inside an onClick handler is not
// mistaken for the end of the tag.
function readOpeningTag(src, start) {
  let i = start;
  let depth = 0;
  let quote = null;
  while (i < src.length) {
    const ch = src[i];
    if (quote !== null) {
      if (ch === quote && src[i - 1] !== "\\") quote = null;
    } else if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
    } else if (ch === ">" && depth === 0) {
      return src.slice(start, i + 1);
    }
    i++;
  }
  return src.slice(start);
}

// Named exceptions from the task: the dark background of the box
// (modal__overlay) and the box's own stopPropagation handler.
function isNamedException(tagText) {
  return tagText.includes("modal__overlay") || tagText.includes("stopPropagation");
}

function findProblems(file, src) {
  const problems = [];
  const tagStart = /<(li|span|div|p)\b/gi;
  let match;
  while ((match = tagStart.exec(src)) !== null) {
    const tag = match[1].toLowerCase();
    const tagText = readOpeningTag(src, match.index);
    if (!/\bonClick\s*=/i.test(tagText)) continue;
    if (isNamedException(tagText)) continue;
    const line = src.slice(0, match.index).split("\n").length;
    problems.push(`${file}:${line} <${tag}> has onClick and is not a button`);
  }
  return problems;
}

test("keyboard: no li, span, div or p carries onClick unless it is a button", () => {
  const problems = [];
  for (const file of collectTsx("src")) {
    const src = fs.readFileSync(file, "utf8");
    if (!/\bonClick/i.test(src)) continue;
    problems.push(...findProblems(file, src));
  }
  assert.deepStrictEqual(problems, []);
});
