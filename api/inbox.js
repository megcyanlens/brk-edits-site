// /api/inbox: the owner's view of saved inquiries, behind INBOX_PASSWORD.
//   GET              -> newest 500 inquiries
//   DELETE ?id=<id>  -> removes one inquiry
const crypto = require("crypto");
const { configured, pipeline, ITEMS, INDEX } = require("./_redis");

function authorised(req) {
  const expected = process.env.INBOX_PASSWORD || "";
  const given = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!expected || !given) return false;
  // Compare fixed-length hashes so the check takes the same time whatever was typed.
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Robots-Tag", "noindex");
  if (!process.env.INBOX_PASSWORD) return res.status(503).json({ error: "Set INBOX_PASSWORD in Vercel to use the inbox." });
  if (!authorised(req)) return res.status(401).json({ error: "Wrong password." });
  if (!configured()) return res.status(503).json({ error: "The inquiry database isn't connected yet." });

  try {
    if (req.method === "GET") {
      const [ids] = await pipeline([["ZRANGE", INDEX, 0, 499, "REV"]]);
      if (!ids || !ids.length) return res.status(200).json({ inquiries: [] });
      const [rows] = await pipeline([["HMGET", ITEMS, ...ids]]);
      const inquiries = rows.filter(Boolean).map(r => JSON.parse(r));
      return res.status(200).json({ inquiries });
    }
    if (req.method === "DELETE") {
      const id = String(req.query.id || "");
      if (!/^[a-z0-9]+-[a-f0-9]{8}$/.test(id)) return res.status(400).json({ error: "Missing or invalid id." });
      await pipeline([["HDEL", ITEMS, id], ["ZREM", INDEX, id]]);
      return res.status(200).json({ ok: true });
    }
    res.setHeader("Allow", "GET, DELETE");
    return res.status(405).json({ error: "Use GET or DELETE." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Couldn't reach the inquiry database." });
  }
};
