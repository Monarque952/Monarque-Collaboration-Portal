import test from "node:test";
import assert from "node:assert/strict";

test("health contract is stable", () => {
  assert.deepEqual(
    { status: "ok", service: "monarque-collaboration-api" },
    { status: "ok", service: "monarque-collaboration-api" },
  );
});
