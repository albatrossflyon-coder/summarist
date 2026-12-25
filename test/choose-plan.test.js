import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const PAGE = new URL("../src/app/choose-plan/page.tsx", import.meta.url);
const pageSource = () => fs.readFileSync(PAGE, "utf8");

// Pull one function out of the page source so its real logic can be run
// against a stand-in fetch. No network and no Stripe call are involved.
function extractFunction(src, name) {
  const start = src.indexOf(`async function ${name}`);
  assert.notEqual(start, -1, `${name} is missing from the page`);
  const open = src.indexOf("{", start);
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}" && --depth === 0) return src.slice(start, i + 1);
  }
  assert.fail(`${name} is not closed`);
}

function makeHandler(plan, fetchImpl) {
  const fn = extractFunction(pageSource(), "handleCheckout");
  const state = { loading: false, error: undefined, pushed: [] };
  const setLoading = (value) => { state.loading = value; };
  const setError = (value) => { state.error = value; };
  const router = { push: (url) => state.pushed.push(url) };
  const PLANS = [plan];
  const selected = plan.id;
  const handler = new Function(
    "PLANS", "selected", "setLoading", "setError", "router", "fetch",
    `return (${fn})`,
  )(PLANS, selected, setLoading, setError, router, fetchImpl);
  return { handler, state };
}

test("a 400 reply with {} ends loading and shows one short message", async () => {
  const { handler, state } = makeHandler(
    { id: "premium-plus", priceId: "price_test" },
    async () => ({ ok: false, status: 400, json: async () => ({}) }),
  );
  await handler();
  assert.equal(state.loading, false, "the button is still loading after a 400 reply");
  assert.equal(typeof state.error, "string", "no message is shown after a 400 reply");
  assert.ok(state.error.trim().length > 0 && state.error.length < 80);
  assert.deepEqual(state.pushed, []);
});

test("a missing price id ends loading and shows one short message", async () => {
  let fetched = 0;
  const { handler, state } = makeHandler(
    { id: "premium-plus", priceId: "" },
    async () => { fetched++; return { ok: true, status: 200, json: async () => ({ url: "https://pay.test/x" }) }; },
  );
  await handler();
  assert.equal(fetched, 0, "checkout was called without a price id");
  assert.equal(state.loading, false);
  assert.equal(typeof state.error, "string", "no message is shown when the price id is missing");
  assert.ok(state.error.trim().length > 0 && state.error.length < 80);
  assert.deepEqual(state.pushed, []);
});

test("a good reply still goes to the link", async () => {
  const { handler, state } = makeHandler(
    { id: "premium-plus", priceId: "price_test" },
    async () => ({ ok: true, status: 200, json: async () => ({ url: "https://pay.test/session" }) }),
  );
  await handler();
  assert.deepEqual(state.pushed, ["https://pay.test/session"]);
});
