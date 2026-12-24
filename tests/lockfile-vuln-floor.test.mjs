import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));

const parse = (v) => v.split(/[.-]/).slice(0, 3).map(Number);
const gte = (a, b) => {
  const [x, y] = [parse(a), parse(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return true;
};

// First patched releases for the 2026-12-24 alerts, card 1466.
const FLOORS = {
  next: "16.5.3",
  "websocket-driver": "0.8.3",
  postcss: "8.5.23",
  sharp: "0.35.6",
  nanoid: "3.3.18",
  protobufjs: "7.6.6",
  "@grpc/grpc-js": "1.9.16",
  "source-map-js": "1.2.2",
};

const installed = (name) =>
  Object.entries(lock.packages)
    .filter(([k]) => k === `node_modules/${name}`)
    .map(([, p]) => p.version);

test("lock file has no vulnerable copies of the alerted packages", (t) => {
  for (const [name, floor] of Object.entries(FLOORS)) {
    const versions = installed(name);
    assert.ok(versions.length > 0, `${name} missing from lock file`);
    for (const v of versions) assert.ok(gte(v, floor), `${name} ${v} < ${floor}`);
  }
  for (const [k, p] of Object.entries(lock.packages)) {
    // nested copies too
    for (const [name, floor] of Object.entries(FLOORS)) {
      if (k.endsWith(`node_modules/${name}`)) assert.ok(gte(p.version, floor), `${k} ${p.version} < ${floor}`);
    }
  }
});

test("next stays on the 16.x line in package.json and lock file", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.dependencies.next, lock.packages["node_modules/next"].version, "package.json and lock next differ");
  assert.equal(pkg.dependencies.next.split(".")[0], "16");
  assert.equal(pkg.devDependencies["eslint-config-next"].split(".")[0], "16");
  assert.ok(gte(pkg.devDependencies["eslint-config-next"], lock.packages["node_modules/eslint-config-next"].version) ||
    pkg.devDependencies["eslint-config-next"] === lock.packages["node_modules/eslint-config-next"].version);
});
