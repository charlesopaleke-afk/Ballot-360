const APP_ORIGIN = "https://ballot-360.pages.dev";
const MAX_BALLOT_BODY_BYTES = 8 * 1024;
const RATE_LIMIT_REQUESTS = 20;
const RATE_LIMIT_WINDOW_SECONDS = 600;

const corsHeaders = {
  "access-control-allow-origin": APP_ORIGIN,
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type",
  vary: "Origin"
};

const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    ...corsHeaders,
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  }
});

const hex = bytes => [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");

async function hmac(value, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

export function isRateLimited(requestCount) {
  return requestCount > RATE_LIMIT_REQUESTS;
}

export async function verifyTurnstile(token, ip, env) {
  if (env.TURNSTILE_ENABLED !== "true" || !token || !env.TURNSTILE_SECRET) return false;

  const body = new URLSearchParams({
    secret: env.TURNSTILE_SECRET,
    response: token
  });
  if (ip) body.set("remoteip", ip);

  try {
    const result = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body
    });
    if (!result.ok) return false;
    return (await result.json()).success === true;
  } catch {
    return false;
  }
}

export async function readBallotBody(request) {
  const contentType = request.headers.get("content-type") || "";
  if (!/^application\/json(?:\s*;|\s*$)/i.test(contentType)) {
    return { error: "Content-Type must be application/json.", status: 415 };
  }

  const declaredLength = Number(request.headers.get("content-length") || 0);
  if (declaredLength > MAX_BALLOT_BODY_BYTES) {
    return { error: "Request body is too large.", status: 413 };
  }

  if (!request.body) return { error: "Invalid request body.", status: 400 };

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > MAX_BALLOT_BODY_BYTES) {
        await reader.cancel();
        return { error: "Request body is too large.", status: 413 };
      }
      chunks.push(value);
    }
  } catch {
    return { error: "Unable to read request body.", status: 400 };
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  try {
    return { body: JSON.parse(new TextDecoder().decode(bytes)) };
  } catch {
    return { error: "Invalid request body.", status: 400 };
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json({ ok: true, service: "Ballot 360 API", mode: "educational simulation", apiVersion: 2 });
    }
    if (url.pathname === "/api/config" && request.method === "GET") {
      return json({
        turnstileEnabled: env.TURNSTILE_ENABLED === "true" && Boolean(env.TURNSTILE_SITE_KEY),
        turnstileSiteKey: env.TURNSTILE_ENABLED === "true" ? (env.TURNSTILE_SITE_KEY || null) : null
      });
    }
    if (!env.DB) return json({ error: "Database is not configured yet." }, 503);

    if (url.pathname === "/api/contests" && request.method === "GET") {
      const rows = await env.DB.prepare(
        "SELECT contest_id AS id,title,contest_type AS type,election_cycle AS cycle,state,status,geography_level AS geographyLevel FROM contests WHERE status='open' ORDER BY sort_order,title"
      ).all();
      const contests = await Promise.all((rows.results || []).map(async contest => {
        const options = await env.DB.prepare(
          "SELECT option_id AS id,label FROM ballot_options WHERE contest_id=? AND enabled=1 ORDER BY option_id"
        ).bind(contest.id).all();
        return { ...contest, options: options.results || [] };
      }));
      return json({ contests, label: "Fictional educational contests only" });
    }

    if (url.pathname === "/api/ballot" && request.method === "POST") {
      const parsed = await readBallotBody(request);
      if (parsed.error) return json({ error: parsed.error }, parsed.status);

      const { contestId, optionId, deviceToken, turnstileToken } = parsed.body || {};
      if (![contestId, optionId, deviceToken].every(v => typeof v === "string" && v.length > 0 && v.length <= 160)) {
        return json({ error: "Please provide a valid contest, option and browser token." }, 400);
      }
      if (!/^[a-z0-9_-]+$/i.test(contestId) || !/^[a-z0-9_-]+$/i.test(optionId) || deviceToken.length < 24) {
        return json({ error: "Invalid ballot data." }, 400);
      }
      if (!env.DEVICE_TOKEN_SECRET) return json({ error: "Server security secret is not configured." }, 503);

      const contest = await env.DB.prepare(
        "SELECT contest_id FROM contests WHERE contest_id=? AND status='open'"
      ).bind(contestId).first();
      if (!contest) return json({ error: "This practice contest is not open." }, 400);

      const allowed = await env.DB.prepare(
        "SELECT 1 AS allowed FROM ballot_options WHERE contest_id=? AND option_id=? AND enabled=1"
      ).bind(contestId, optionId).first();
      if (!allowed) return json({ error: "That practice option is not currently available." }, 400);

      const ip = request.headers.get("cf-connecting-ip") || "";
      const now = Math.floor(Date.now() / 1000);
      const windowStart = Math.floor(now / RATE_LIMIT_WINDOW_SECONDS) * RATE_LIMIT_WINDOW_SECONDS;
      const ipHash = ip ? await hmac(ip, env.DEVICE_TOKEN_SECRET) : null;

      if (ipHash) {
        await env.DB.prepare(
          "INSERT INTO ip_rate_windows(ip_hash,window_start,request_count) VALUES(?,?,1) ON CONFLICT(ip_hash,window_start) DO UPDATE SET request_count=request_count+1"
        ).bind(ipHash, windowStart).run();

        const row = await env.DB.prepare(
          "SELECT request_count FROM ip_rate_windows WHERE ip_hash=? AND window_start=?"
        ).bind(ipHash, windowStart).first();

        if (row && isRateLimited(row.request_count)) {
          const challengePassed = await verifyTurnstile(turnstileToken, ip, env);
          if (!challengePassed) {
            return json({
              error: env.TURNSTILE_ENABLED === "true"
                ? "Unusual network activity detected. Complete the security check and try again. Shared networks are not automatically disqualified."
                : "This network has reached its short-window request limit. Please wait a few minutes and try again. Shared networks are not permanently blocked.",
              retryAfterSeconds: Math.max(1, windowStart + RATE_LIMIT_WINDOW_SECONDS - now)
            }, 429);
          }
        }

        await env.DB.prepare("DELETE FROM ip_rate_windows WHERE window_start < ?")
          .bind(windowStart - 86400).run();
      }

      const deviceHash = await hmac(deviceToken, env.DEVICE_TOKEN_SECRET);
      const receiptId = crypto.randomUUID();
      const batch = await env.DB.batch([
        env.DB.prepare(
          "INSERT INTO ballot_receipts(id,contest_id,device_hash) VALUES(?,?,?) ON CONFLICT(contest_id,device_hash) DO NOTHING"
        ).bind(receiptId, contestId, deviceHash),
        env.DB.prepare(
          "INSERT INTO ballot_tallies(contest_id,option_id,votes) SELECT ?,?,1 WHERE changes()=1 ON CONFLICT(contest_id,option_id) DO UPDATE SET votes=votes+1"
        ).bind(contestId, optionId)
      ]);

      if (!batch[0].meta || batch[0].meta.changes !== 1) {
        return json({ error: "This browser has already submitted a simulated ballot for this contest." }, 409);
      }
      return json({ accepted: true, message: "Your simulated ballot has been recorded. Thank you for participating." }, 201);
    }

    if (url.pathname === "/api/results" && request.method === "GET") {
      const contestId = url.searchParams.get("contest") || "presidential-demo";
      if (!/^[a-z0-9_-]+$/i.test(contestId)) return json({ error: "Invalid contest." }, 400);

      const rows = await env.DB.prepare(
        "SELECT o.option_id,o.label,COALESCE(t.votes,0) AS votes FROM ballot_options o LEFT JOIN ballot_tallies t ON t.contest_id=o.contest_id AND t.option_id=o.option_id WHERE o.contest_id=? AND o.enabled=1 ORDER BY o.option_id"
      ).bind(contestId).all();

      const totals = rows.results || [];
      const totalVotes = totals.reduce((sum, row) => sum + row.votes, 0);
      return json({
        contestId,
        totalVotes,
        totals: totals.map(row => ({
          ...row,
          percentage: totalVotes ? Number((row.votes / totalVotes * 100).toFixed(1)) : 0
        })),
        label: "Aggregated simulation data only"
      });
    }

    return json({ error: "Not found." }, 404);
  }
};
