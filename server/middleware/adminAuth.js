import crypto from "crypto";

export function requireAdmin(req, res, next) {
  const expected = (process.env.ADMIN_TOKEN ?? "").trim();
  if (expected.length < 32) {
    return res.status(503).json({ message: "Admin is not configured." });
  }

  const header = req.get("authorization") ?? "";
  const given = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ message: "Unauthorized." });
  }

  next();
}