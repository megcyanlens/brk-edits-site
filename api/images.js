// /api/images: the owner's image manager, behind INBOX_PASSWORD.
//   GET                         -> every slot, with its default file and any upload's details
//   POST { slot, type, data }   -> replaces a slot's image (data is base64)
//   DELETE ?slot=<id>           -> puts the original image back
const { configured, pipeline } = require("./_redis");
const { authorised } = require("./_auth");
const { SLOTS, BY_ID, key, META } = require("./_slots");

const MAX_BYTES = 3 * 1024 * 1024;
// First bytes of each accepted format, so only real images are stored.
const SIGNATURES = {
  "image/jpeg": b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/png": b => b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  "image/webp": b => b.slice(0, 4).toString() === "RIFF" && b.slice(8, 12).toString() === "WEBP"
};

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (!process.env.INBOX_PASSWORD) return res.status(503).json({ error: "Set INBOX_PASSWORD in Vercel to use this page." });
  if (!authorised(req)) return res.status(401).json({ error: "Wrong password." });
  if (!configured()) return res.status(503).json({ error: "The site database isn't connected yet." });

  try {
    if (req.method === "GET") {
      const [meta] = await pipeline([["HGETALL", META]]);
      const info = {};
      // Upstash returns HGETALL as a flat [field, value, ...] list.
      for (let i = 0; meta && i < meta.length; i += 2) info[meta[i]] = JSON.parse(meta[i + 1]);
      return res.status(200).json({ slots: SLOTS.map(s => ({ ...s, custom: info[s.id] || null })) });
    }

    if (req.method === "POST") {
      const b = req.body || {};
      const slot = BY_ID[String(b.slot || "")];
      if (!slot) return res.status(400).json({ error: "Unknown image slot." });
      const type = String(b.type || "");
      if (!SIGNATURES[type]) return res.status(400).json({ error: "Use a JPEG, PNG or WebP image." });
      const buf = Buffer.from(String(b.data || ""), "base64");
      if (!buf.length) return res.status(400).json({ error: "The image was empty." });
      if (buf.length > MAX_BYTES) return res.status(413).json({ error: "That image is too large. Try a smaller one." });
      if (!SIGNATURES[type](buf)) return res.status(400).json({ error: "That file doesn't look like a valid image." });
      const updatedAt = new Date().toISOString();
      await pipeline([
        ["HSET", key(slot.id), "type", type, "data", buf.toString("base64"), "updatedAt", updatedAt],
        ["HSET", META, slot.id, JSON.stringify({ type, bytes: buf.length, updatedAt })]
      ]);
      return res.status(200).json({ ok: true, updatedAt });
    }

    if (req.method === "DELETE") {
      const slot = BY_ID[String(req.query.slot || "")];
      if (!slot) return res.status(400).json({ error: "Unknown image slot." });
      await pipeline([["DEL", key(slot.id)], ["HDEL", META, slot.id]]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ error: "Use GET, POST or DELETE." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Couldn't reach the site database." });
  }
};
