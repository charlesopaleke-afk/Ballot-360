import test from "node:test";
import assert from "node:assert/strict";
import { isRateLimited, readBallotBody, verifyTurnstile } from "./worker.js";

test("rate limit allows the configured threshold", () => {
  assert.equal(isRateLimited(19), false);
  assert.equal(isRateLimited(20), false);
});

test("rate limit triggers above the configured threshold", () => {
  assert.equal(isRateLimited(21), true);
});

test("ballot body requires JSON content type", async () => {
  const request = new Request("https://example.test/api/ballot", {
    method: "POST",
    headers: { "content-type": "text/plain" },
    body: "{}"
  });
  const result = await readBallotBody(request);
  assert.equal(result.status, 415);
});

test("ballot body rejects malformed JSON", async () => {
  const request = new Request("https://example.test/api/ballot", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{"
  });
  const result = await readBallotBody(request);
  assert.equal(result.status, 400);
});

test("ballot body rejects payloads over 8 KiB", async () => {
  const request = new Request("https://example.test/api/ballot", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ data: "x".repeat(9000) })
  });
  const result = await readBallotBody(request);
  assert.equal(result.status, 413);
});

test("Turnstile is not treated as passed when disabled", async () => {
  const result = await verifyTurnstile("token", "203.0.113.1", {
    TURNSTILE_ENABLED: "false",
    TURNSTILE_SECRET: "unused"
  });
  assert.equal(result, false);
});
