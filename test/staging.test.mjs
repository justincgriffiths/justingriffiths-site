import { test } from "node:test";
import assert from "node:assert/strict";
import { stagePage } from "../staging/build.mjs";
import worker from "../staging/worker.js";

const html = `<html><head><title>x</title></head><body>
<details class="notes"><summary>Design notes</summary>secret plan</details>
<img src="../assets/nz-a.jpg"><img src="../assets/nz-a.jpg"><img src="../assets/co-b.jpg"></body></html>`;

test("stagePage drops the design notes, rewrites photos and adds noindex", () => {
  const { page, images } = stagePage(html);
  assert.ok(!page.includes("Design notes"));
  assert.ok(page.includes('src="/img/nz-a.jpg"'));
  assert.ok(page.includes('name="robots" content="noindex, nofollow"'));
  assert.deepEqual(images, ["nz-a.jpg", "co-b.jpg"]);
});

const assets = { fetch: async () => new Response("page") };
const env = { ACCESS_TEAM_DOMAIN: "t.cloudflareaccess.com", STAGING_AUD: "aud", ASSETS: assets };

test("staging answers 404 without an Access token", async () => {
  const res = await worker.fetch(new Request("https://staging.justingriffiths.com/"), env);
  assert.equal(res.status, 404);
});

test("staging answers 404 when STAGING_AUD is unset, even with a token", async () => {
  const req = new Request("https://staging.justingriffiths.com/", { headers: { "Cf-Access-Jwt-Assertion": "a.b.c" } });
  const res = await worker.fetch(req, { ...env, STAGING_AUD: "" });
  assert.equal(res.status, 404);
});

test("staging answers 404 for a forged token", async () => {
  const req = new Request("https://staging.justingriffiths.com/", { headers: { "Cf-Access-Jwt-Assertion": "eyJhbGciOiJSUzI1NiJ9.e30.c2ln" } });
  const res = await worker.fetch(req, { ...env, ACCESS_TEAM_DOMAIN: "invalid.invalid" });
  assert.equal(res.status, 404);
});
