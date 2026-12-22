import test from "node:test";
import assert from "node:assert/strict";
import { removeSaved } from "../public/js/storage.js";

test("removeSaved removes only the requested NaukriKit record", () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  const values = new Map([
    ["naukrikit:resume", JSON.stringify({ name: "Candidate" })],
    ["naukrikit:applications", JSON.stringify([])]
  ]);
  const storage = {
    getItem: (key) => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: (key) => values.delete(key),
    key: (index) => [...values.keys()][index] ?? null,
    get length() { return values.size; }
  };
  Object.defineProperty(globalThis, "localStorage", { configurable: true, value: storage });
  try {
    assert.equal(removeSaved("resume"), true);
    assert.equal(storage.getItem("naukrikit:resume"), null);
    assert.notEqual(storage.getItem("naukrikit:applications"), null);
    assert.equal(removeSaved("../applications"), false);
  } finally {
    if (prior) Object.defineProperty(globalThis, "localStorage", prior);
    else delete globalThis.localStorage;
  }
});
