import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import { verifyAccessJwt, resetKeyCache } from "../src/access.js";

const TEAM = "team.cloudflareaccess.com", AUD = "aud123";
const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
const { publicKey, privateKey } = await crypto.subtle.generateKey(
  { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...(await crypto.subtle.exportKey("jwk", publicKey)), kid: "k1" };
const certs = async () => new Response(JSON.stringify({ keys: [jwk] }));
async function token(over = {}, key = privateKey) {
  const h = enc({ alg: "RS256", kid: "k1" });
  const p = enc({ aud: [AUD], iss: `https://${TEAM}`, exp: Math.floor(Date.now() / 1000) + 600, ...over });
  const sig = Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${h}.${p}`))).toString("base64url");
  return `${h}.${p}.${sig}`;
}
const req = (t) => new Request("https://justingriffiths.com/fleet/", { headers: t ? { "Cf-Access-Jwt-Assertion": t } : {} });
const env = { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD };
const v = (r, e = env) => { resetKeyCache(); return verifyAccessJwt(r, e, certs); };

test("valid token passes", async () => assert.equal(await v(req(await token())), true));
test("no token fails", async () => assert.equal(await v(req()), false));
test("wrong audience fails", async () => assert.equal(await v(req(await token({ aud: ["other"] }))), false));
test("wrong issuer fails", async () => assert.equal(await v(req(await token({ iss: "https://evil.example" }))), false));
test("expired fails", async () => assert.equal(await v(req(await token({ exp: 1 }))), false));
test("forged signature fails", async () => {
  const other = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign"]);
  assert.equal(await v(req(await token({}, other.privateKey))), false);
});
test("alg none fails", async () => {
  const t = `${enc({ alg: "none", kid: "k1" })}.${enc({ aud: [AUD], iss: `https://${TEAM}`, exp: 9e9 })}.x`;
  assert.equal(await v(req(t)), false);
});
test("unset config fails closed", async () => assert.equal(await v(req(await token()), {}), false));

const assets = { fetch: async () => new Response("scene") };
const hit = (path, headers) => worker.fetch(new Request(`https://justingriffiths-site.jg-personal.workers.dev${path}`, { headers }), { ASSETS: assets, ...env });
test("worker: /fleet/ without token is 404, not a redirect to .info", async () => {
  assert.equal((await hit("/fleet/")).status, 404);
  assert.equal((await hit("/fleet/scene.js")).status, 404);
});
test("worker: other unknown paths 301 to /archive/ on .com", async () => {
  const r = await hit("/research");
  assert.equal(r.status, 301);
  assert.equal(r.headers.get("location"), "https://justingriffiths-site.jg-personal.workers.dev/archive/research");
});
test("worker: /archive/ is served from assets with noindex", async () => {
  const r = await hit("/archive/research/");
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("x-robots-tag"), "noindex, nofollow");
});
test("worker: hub stays public", async () => assert.equal((await hit("/")).status, 200));
test("worker: gated response is private, no-store, framing denied", async () => {
  const t = await token();
  resetKeyCache();
  const realFetch = globalThis.fetch; globalThis.fetch = certs;
  try {
    const r = await hit("/fleet/", { "Cf-Access-Jwt-Assertion": t });
    assert.equal(r.status, 200);
    assert.equal(r.headers.get("cache-control"), "private, no-store");
    assert.equal(r.headers.get("x-frame-options"), "DENY");
  } finally { globalThis.fetch = realFetch; }
});

// Live feed: /fleet/state.json reads the FLEET_KV binding, only behind the Access gate.
const kv = (value) => ({ get: async (k) => (k === "state.json" ? value : null) });
const hitKv = (path, headers, kvBinding) =>
  worker.fetch(new Request(`https://justingriffiths-site.jg-personal.workers.dev${path}`, { headers }), { ASSETS: assets, FLEET_KV: kvBinding, ...env });
const STATE = JSON.stringify({ seats: ["a"] });
async function authed(path, kvBinding) {
  const t = await token();
  resetKeyCache();
  const realFetch = globalThis.fetch; globalThis.fetch = certs;
  try { return await hitKv(path, { "Cf-Access-Jwt-Assertion": t }, kvBinding); } finally { globalThis.fetch = realFetch; }
}
test("kv: state.json without a token is 404 and never reads KV", async () => {
  let reads = 0;
  const r = await hitKv("/fleet/state.json", {}, { get: async () => { reads++; return STATE; } });
  assert.equal(r.status, 404);
  assert.equal(await r.text(), "Not found");
  assert.equal(reads, 0);
});
test("kv: state.json with a forged token is 404", async () => {
  const r = await hitKv("/fleet/state.json", { "Cf-Access-Jwt-Assertion": "a.b.c" }, kv(STATE));
  assert.equal(r.status, 404);
});
test("kv: state.json behind the gate serves the KV value, private and JSON", async () => {
  const r = await authed("/fleet/state.json", kv(STATE));
  assert.equal(r.status, 200);
  assert.equal(await r.text(), STATE);
  assert.match(r.headers.get("content-type"), /application\/json/);
  assert.equal(r.headers.get("cache-control"), "private, no-store");
  assert.equal(r.headers.get("x-frame-options"), "DENY");
});
test("kv: empty or unbound KV is 404 behind the gate", async () => {
  assert.equal((await authed("/fleet/state.json", kv(null))).status, 404);
  assert.equal((await authed("/fleet/state.json", undefined)).status, 404);
});
test("kv: the state is reachable at no path outside /fleet/", async () => {
  for (const p of ["/state.json", "/fleet-state.json", "/marketing-101/state.json"]) {
    // Real assets 404 a file the build did not ship; the stand-in answers 200 to everything.
    const r = await worker.fetch(new Request(`https://justingriffiths-site.jg-personal.workers.dev${p}`),
      { ASSETS: { fetch: async () => new Response("nope", { status: 404 }) }, FLEET_KV: kv(STATE), ...env });
    assert.notEqual(r.status, 200, p);
    assert.doesNotMatch(await r.text(), /seats/, p);
  }
});

// /fleet/meta/: Justin-only on top of the Fleet Access gate. The email claim must be in META_ALLOWLIST; unset means nobody.
const META = JSON.stringify({ clients: [] });
async function metaHit(path, email, allow) {
  const t = await token(email ? { email } : {});
  resetKeyCache();
  const realFetch = globalThis.fetch; globalThis.fetch = certs;
  try {
    return await worker.fetch(new Request(`https://justingriffiths.com${path}`, { headers: { "Cf-Access-Jwt-Assertion": t } }),
      { ASSETS: assets, FLEET_KV: { get: async (k) => (k === "meta.json" ? META : null) }, ...env, ...(allow === undefined ? {} : { META_ALLOWLIST: allow }) });
  } finally { globalThis.fetch = realFetch; }
}
test("meta: allowlisted email gets the page and the feed", async () => {
  assert.equal((await metaHit("/fleet/meta/", "Me@Example.com", "me@example.com,x@y.z")).status, 200);
  const r = await metaHit("/fleet/meta/state.json", "me@example.com", "me@example.com");
  assert.equal(r.status, 200);
  assert.equal(await r.text(), META);
});
test("meta: another Fleet user, no email, or unset allowlist is 404", async () => {
  assert.equal((await metaHit("/fleet/meta/", "other@example.com", "me@example.com")).status, 404);
  assert.equal((await metaHit("/fleet/meta/state.json", "other@example.com", "me@example.com")).status, 404);
  assert.equal((await metaHit("/fleet/meta/", null, "me@example.com")).status, 404);
  assert.equal((await metaHit("/fleet/meta/", "me@example.com")).status, 404);
});
test("meta: no token is 404 and /fleet/state.json is unaffected", async () => {
  assert.equal((await hit("/fleet/meta/")).status, 404);
  assert.equal((await authed("/fleet/state.json", kv(STATE))).status, 200);
});

// site#56: .com answers every path with the construction page; workers.dev is the staging host with the full site.
const STAGING = "justingriffiths-site.jg-personal.workers.dev";
// Like the real ASSETS binding (html_handling auto-trailing-slash): /construction.html 307s to
// /construction with an empty body, and /construction serves the page. Live .com was blank on 2026-11-08.
const page = { fetch: async (r) => {
  const p = new URL(r.url).pathname;
  if (p === "/construction.html") return new Response(null, { status: 307, headers: { Location: "/construction" } });
  return new Response(p === "/construction" ? "<html><head></head>construction" : "<html><head></head>hub", { headers: { "Content-Type": "text/html" } });
} };
const on = (host, path) => worker.fetch(new Request(`https://${host}${path}`), { ASSETS: page, ...env });
// Construction mode is off (Justin, 2026-11-08 /unblock: "Turn it off now"): .com serves the hub again.
// Flip CONSTRUCTION back to true and this test fails, so the gate's state is always deliberate.
test("worker: .com serves the full site, not the construction page", async () => {
  const r = await on("justingriffiths.com", "/");
  assert.equal(r.status, 200);
  const t = await r.text();
  assert.match(t, /hub/);
  assert.doesNotMatch(t, /construction/);
});
test("worker: /fleet/, /media/ and /qwen/ are not replaced on .com", async () => {
  for (const p of ["/qwen/", "/qwen"]) assert.doesNotMatch(await (await on("justingriffiths.com", p)).text(), /construction/, p);
  assert.equal((await on("justingriffiths.com", "/fleet/")).status, 404);
  assert.doesNotMatch(await (await on("justingriffiths.com", "/media/a.png")).text(), /^<html><head><\/head>construction/);
});
test("worker: /qwen/dashboard/ and its writeups are served on .com, not sent to the archive or construction page", async () => {
  for (const p of ["/qwen/dashboard/", "/qwen/dashboard/writeups/fill-a-table/", "/qwen/dashboard/vendor/tabler.min.css"]) {
    const r = await on("justingriffiths.com", p);
    assert.equal(r.status, 200, p);
    const t = await r.text();
    assert.match(t, /hub/, p);
    assert.doesNotMatch(t, /construction/, p);
  }
  const bare = await on("justingriffiths.com", "/qwen/dashboard");
  assert.equal(bare.status, 301);
  assert.equal(bare.headers.get("location"), "https://justingriffiths.com/qwen/dashboard/");
});
test("worker: workers.dev serves the full site, noindex", async () => {
  const r = await on(STAGING, "/");
  assert.equal(r.headers.get("x-robots-tag"), "noindex, nofollow");
  const t = await r.text();
  assert.match(t, /hub/);
  assert.match(t, /<meta name="robots" content="noindex">/);
});

test("worker: root files the build ships (portrait.webp, og.jpg) are served, not sent to the archive", async () => {
  const shipped = new Set(["/portrait.webp", "/og.jpg"]);
  const a = { fetch: async (r) => (shipped.has(new URL(r.url).pathname) ? new Response("img") : new Response("nope", { status: 404 })) };
  const get = (path) => worker.fetch(new Request(`https://justingriffiths.com${path}`), { ASSETS: a, ...env });
  for (const p of shipped) assert.equal((await get(p)).status, 200);
  const miss = await get("/old-page.html");
  assert.equal(miss.status, 301);
  assert.equal(miss.headers.get("location"), "https://justingriffiths.com/archive/old-page.html");
});
