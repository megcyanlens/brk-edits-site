// POST /api/inquiry: saves a design or partnership inquiry from the site form.
const crypto = require("crypto");
const { configured, pipeline, ITEMS, INDEX } = require("./_redis");

const MAX_PER_HOUR = 10;
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v, allowed) => (Array.isArray(v) ? v.filter(x => allowed.includes(x)) : []);

const DESIGN_TYPES = ["Rebrand or identity", "Matchday graphics", "Kit design", "Campaign or event artwork", "Video edit"];
const PARTNER_TYPES = ["On the kit", "In the vlogs", "In the feed", "At an event", "Something else"];

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST." });
  }
  if (!configured()) return res.status(503).json({ error: "Inquiries aren't set up yet." });

  const b = req.body || {};
  // Hidden field real visitors never fill in; bots usually do. Pretend success.
  if (str(b.website, 200)) return res.status(200).json({ ok: true });

  const kind = b.kind === "partner" ? "partner" : "design";
  const d = {
    kind,
    name: str(b.name, 120),
    email: str(b.email, 200),
    org: str(b.org, 160),
    types: list(b.types, kind === "design" ? DESIGN_TYPES : PARTNER_TYPES),
    message: str(b.message, 4000)
  };
  if (kind === "design") { d.budget = str(b.budget, 40); d.when = str(b.when, 40); }
  else { d.offer = str(b.offer, 40); d.season = str(b.season, 40); }

  if (!d.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email) || !d.types.length || !d.message) {
    return res.status(400).json({ error: "Name, a valid email, at least one option and a message are required." });
  }

  try {
    const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || "unknown";
    const rlKey = "brk:rl:" + crypto.createHash("sha256").update(ip).digest("hex").slice(0, 24);
    const [count] = await pipeline([["INCR", rlKey]]);
    if (count === 1) await pipeline([["EXPIRE", rlKey, 3600]]);
    if (count > MAX_PER_HOUR) return res.status(429).json({ error: "Too many inquiries from this connection. Try again in an hour." });

    const now = Date.now();
    const id = now.toString(36) + "-" + crypto.randomBytes(4).toString("hex");
    const record = { id, ...d, submittedAt: new Date(now).toISOString() };
    await pipeline([["HSET", ITEMS, id, JSON.stringify(record)], ["ZADD", INDEX, now, id]]);
    return res.status(200).json({ ok: true, id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Couldn't save the inquiry." });
  }
};
