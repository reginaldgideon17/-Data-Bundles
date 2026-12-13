import { Router } from "express";
import { requireAdmin } from "../middleware/adminAuth.js";

const router = Router();

router.use(requireAdmin);   // everything below this line needs the token

router.get("/ping", (req, res) => res.json({ ok: true }));

export default router;