import jwt from "jsonwebtoken";
import { getPasswordHash } from "../services/adminPassword.js";

export async function requireAdmin(req, res, next) {
  const secret = (process.env.JWT_SECRET ?? "").trim();
  if (secret.length < 32) return res.status(503).json({ message: "Admin is not configured." });
  const header = req.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";

  let hash;
  try {
    hash = await getPasswordHash();
  } catch (error) {
    console.error("admin auth failed:", error.message);
    return res.status(503).json({ message: "Could not check your login. Try again." });
  }

  // The password hash is part of the signing key, so changing the password logs out every old session.
  try {
    jwt.verify(token, secret + hash);
  } catch {
    return res.status(401).json({ message: "Unauthorized." });
  }
  next();
}
