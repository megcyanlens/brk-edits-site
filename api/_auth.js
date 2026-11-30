// Shared password check for the owner-only pages (inbox and images), using INBOX_PASSWORD.
const crypto = require("crypto");

function authorised(req) {
  const expected = process.env.INBOX_PASSWORD || "";
  const given = String(req.headers.authorization || "").replace(/^Bearer\s+/i, "");
  if (!expected || !given) return false;
  // Compare fixed-length hashes so the check takes the same time whatever was typed.
  const a = crypto.createHash("sha256").update(given).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

module.exports = { authorised };
