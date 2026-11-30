// GET /api/img?s=<slot>: serves the owner's uploaded image for a slot,
// or redirects to the built-in default when nothing has been uploaded.
const { configured, pipeline } = require("./_redis");
const { BY_ID, key } = require("./_slots");

// Short cache so a new upload shows on the site within about a minute,
// while the CDN keeps serving fast from cache in between.
const CACHE = "public, max-age=60, s-maxage=60, stale-while-revalidate=86400";

module.exports = async (req, res) => {
  const slot = BY_ID[String(req.query.s || "")];
  if (!slot) return res.status(404).end("Unknown image.");
  const fallback = () => { res.setHeader("Cache-Control", CACHE); res.redirect(302, "/" + slot.file); };
  if (!configured()) return fallback();
  try {
    const [[type, data]] = await pipeline([["HMGET", key(slot.id), "type", "data"]]);
    if (!type || !data) return fallback();
    res.setHeader("Content-Type", type);
    res.setHeader("Cache-Control", CACHE);
    res.setHeader("X-Content-Type-Options", "nosniff");
    return res.status(200).end(Buffer.from(data, "base64"));
  } catch (err) {
    console.error(err);
    return fallback();
  }
};
