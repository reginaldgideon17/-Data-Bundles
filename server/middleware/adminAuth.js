import jwt from "jsonwebtoken";

export function requireAdmin(req, res, next) {
  const secret = (process.env.JWT_SECRET ?? "").trim();
  if (secret.length < 32) {
    return res.status(503).json({ message: "Admin is not configured." });
  }

  const header = req.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  try {
    jwt.verify(token, secret);
    next();
  } catch {
    return res.status(401).json({ message: "Unauthorized." });
  }
}