import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const css = fs.readFileSync(
  path.join(__dirname, "..", "src", "app", "globals.css"),
  "utf8"
);

const wrappers = [
  ".for-you__wrapper",
  ".book-detail__wrapper",
  ".settings__wrapper",
  ".player__wrapper",
  ".choose-plan__wrapper",
  ".search__wrapper",
  ".library__wrapper"
];

// Check that each wrapper has both flex: 1 AND min-width: 0
function hasBothFlex1AndMinWidth0(selector) {
  const selectorRegex = new RegExp(selector + "\\s*\\{([^}]*)\\}", "m");
  const match = css.match(selectorRegex);
  if (!match) return false; // Can't find rule - this is a problem
  
  const ruleBody = match[1];
  // Check for flex: 1 (with possible whitespace)
  const hasFlex = /flex\s*:\s*1/.test(ruleBody);
  // Check for min-width: 0
  const hasMinWidth0 = /min-width\s*:\s*0/.test(ruleBody);
  
  return hasFlex && hasMinWidth0;
}

let allPassed = true;
wrappers.forEach(selector => {
  const hasBoth = hasBothFlex1AndMinWidth0(selector);
  if (hasBoth) {
    console.log(`PASS: ${selector} has flex: 1 and min-width: 0`);
  } else {
    console.log(`FAIL: ${selector} is missing flex: 1 or min-width: 0`);
    allPassed = false;
  }
});

assert.strictEqual(allPassed, true, "All wrappers should have flex: 1 and min-width: 0");
