import { Router } from "express";
import { requireAdmin } from "../middleware/adminAuth.js";
import { listRecentOrders } from "../models/orders.model.js";

const router = Router();

router.use(requireAdmin);

router.get("/ping", (req, res) => res.json({ ok: true }));

router.get("/orders", async (req, res) => {
  try {
    const { status, limit } = req.query;
    const orders = await listRecentOrders({ status, limit });
    res.json({ orders });
  } catch (error) {
    console.error("admin listOrders failed:", error.message);
    res.status(500).json({ message: "Could not load orders." });
  }
});

export default router;