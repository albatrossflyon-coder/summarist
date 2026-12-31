import { test } from "node:test";
import assert from "node:assert/strict";

// Test the decide function logic directly
function decide(ready, uid) {
  if (!ready && uid === null) {
    return "wait";
  }
  if (ready && uid !== null) {
    return "show";
  }
  return "go home";
}

test("decide for visitor without login (ready=false, uid=null)", () => {
  const result = decide(false, null);
  assert.equal(result, "wait");
});

test("decide for logged in user (ready=true, uid set)", () => {
  const result = decide(true, "user-123");
  assert.equal(result, "show");
});

test("decide for ready false but uid exists (go home)", () => {
  const result = decide(false, "user-123");
  assert.equal(result, "go home");
});

test("decide for ready true but no uid (go home)", () => {
  const result = decide(true, null);
  assert.equal(result, "go home");
});
