const APP_ORIGIN = "https://ballot-360.pages.dev";
const corsHeaders = { "access-control-allow-origin": APP_ORIGIN, "access-control-allow-methods": "GET,POST,OPTIONS", "access-control-allow-headers": "content-type", "vary": "Origin" };
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
async function hmac(value, secret) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}
async function verifyTurnstile(token, ip, env) {
  if (env.TURNSTILE_ENABLED !== "true") return true;
  if (!token || !env.TURNSTILE_SECRET) return false;
  const body = new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: token });
  if (ip) body.set("remoteip", ip);
  const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body });
  const data = await result.json();
  return data.success === true;
}
export default {
 async fetch(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (url.pathname === "/api/health") return json({ ok: true, service: "Ballot 360 API", mode: "educational simulation" });
  if (url.pathname === "/api/config") return json({ turnstileEnabled: env.TURNSTILE_ENABLED === "true" && Boolean(env.TURNSTILE_SITE_KEY), turnstileSiteKey: env.TURNSTILE_ENABLED === "true" ? (env.TURNSTILE_SITE_KEY || null) : null });
  if (!env.DB) return json({ error: "Database is not configured yet." }, 503);
  if (url.pathname === "/api/ballot" && request.method === "POST") {
   let body;
   try { body = await request.json(); } catch { return json({ error: "Invalid request body." }, 400); }
   const { contestId, optionId, deviceToken, turnstileToken } = body || {};
   if (![contestId, optionId, deviceToken].every(v => typeof v === "string" && v.length > 0 && v.length <= 160)) return json({ error: "Please provide a valid contest, option and browser token." }, 400);
   if (!/^[a-z0-9_-]+$/i.test(contestId) || !/^[a-z0-9_-]+$/i.test(optionId) || deviceToken.length < 24) return json({ error: "Invalid ballot data." }, 400);
   if (!env.DEVICE_TOKEN_SECRET) return json({ error: "Server security secret is not configured." }, 503);
   const allowedOption = await env.DB.prepare("SELECT 1 AS allowed FROM ballot_options WHERE contest_id=? AND option_id=? AND enabled=1").bind(contestId, optionId).first();
   if (!allowedOption) return json({ error: "That practice option is not currently available." }, 400);
   const ip = request.headers.get("cf-connecting-ip") || "";
   const now = Math.floor(Date.now() / 1000);
   const windowStart = Math.floor(now / 600) * 600;
   const ipHash = ip ? await hmac(ip, env.DEVICE_TOKEN_SECRET) : null;
   if (ipHash) {
    await env.DB.prepare("INSERT INTO ip_rate_windows(ip_hash, window_start, request_count) VALUES(?,?,1) ON CONFLICT(ip_hash,window_start) DO UPDATE SET request_count=request_count+1").bind(ipHash, windowStart).run();
    const row = await env.DB.prepare("SELECT request_count FROM ip_rate_windows WHERE ip_hash=? AND window_start=?").bind(ipHash, windowStart).first();
    if (row && row.request_count > 20) {
     const passed = await verifyTurnstile(turnstileToken, ip, env);
     if (!passed) return json({ error: "We noticed an unusual burst of activity from this network. Complete the security check and try again. People sharing this network are not automatically disqualified." }, 429);
    }
    await env.DB.prepare("DELETE FROM ip_rate_windows WHERE window_start < ?").bind(windowStart - 86400).run();
   }
   const deviceHash = await hmac(deviceToken, env.DEVICE_TOKEN_SECRET);
   const receiptId = crypto.randomUUID();
   const batch = await env.DB.batch([
    env.DB.prepare("INSERT INTO ballot_receipts(id,contest_id,device_hash) VALUES(?,?,?) ON CONFLICT(contest_id,device_hash) DO NOTHING").bind(receiptId, contestId, deviceHash),
    env.DB.prepare("INSERT INTO ballot_tallies(contest_id,option_id,votes) SELECT ?, ?, 1 WHERE changes() = 1 ON CONFLICT(contest_id,option_id) DO UPDATE SET votes=votes+1").bind(contestId, optionId)
   ]);
   const insert = batch[0];
   if (!insert.meta || insert.meta.changes !== 1) return json({ error: "This browser has already submitted a simulated ballot for this contest." }, 409);
   return json({ accepted: true, message: "Your simulated ballot has been recorded. Thank you for participating." }, 201);
  }
  if (url.pathname === "/api/results" && request.method === "GET") {
   const contestId = url.searchParams.get("contest") || "presidential-demo";
   if (!/^[a-z0-9_-]+$/i.test(contestId)) return json({ error: "Invalid contest." }, 400);
   const rows = await env.DB.prepare("SELECT option_id, votes FROM ballot_tallies WHERE contest_id=? ORDER BY option_id").bind(contestId).all();
   return json({ contestId, totals: rows.results || [], label: "Aggregated simulation data only" });
  }
  return json({ error: "Not found." }, 404);
 }
};