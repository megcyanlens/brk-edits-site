// Tiny Upstash Redis REST client (no npm dependencies).
// Vercel's Upstash integration sets either UPSTASH_REDIS_REST_* or KV_REST_API_* variables.
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

function configured() {
  return Boolean(URL_ && TOKEN);
}

// Runs several commands in one round trip; returns each command's result.
async function pipeline(commands) {
  const res = await fetch(URL_.replace(/\/$/, "") + "/pipeline", {
    method: "POST",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" },
    body: JSON.stringify(commands)
  });
  if (!res.ok) throw new Error("Redis request failed: " + res.status);
  const out = await res.json();
  return out.map(r => {
    if (r.error) throw new Error("Redis error: " + r.error);
    return r.result;
  });
}

// Keys: one hash of inquiry JSON by id, plus a sorted set of ids by time for ordering.
const ITEMS = "brk:inquiries";
const INDEX = "brk:inquiries:index";

module.exports = { configured, pipeline, ITEMS, INDEX };
