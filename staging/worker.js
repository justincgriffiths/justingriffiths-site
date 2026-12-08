// Staging Worker for staging.justingriffiths.com. Every request needs a valid Cloudflare Access token
// for the "Staging" app (STAGING_AUD); anything else, including an unset AUD, answers 404.
import { verifyAccessJwt } from "../src/access.js";

export default {
  async fetch(request, env) {
    const ok = await verifyAccessJwt(request, { ACCESS_TEAM_DOMAIN: env.ACCESS_TEAM_DOMAIN, ACCESS_AUD: env.STAGING_AUD });
    if (!ok) return new Response("Not found", { status: 404, headers: { "X-Robots-Tag": "noindex" } });
    const res = await env.ASSETS.fetch(request);
    const headers = new Headers(res.headers);
    headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.set("Cache-Control", "private, no-store");
    return new Response(res.body, { status: res.status, headers });
  },
};
