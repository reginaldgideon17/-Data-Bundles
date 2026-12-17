import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import rateLimit from "express-rate-limit";
import { requireAdmin } from "../middleware/adminAuth.js";

import { getAllBundlesAdmin, updateBundle, saveDataMartOffers } from "../models/bundles.model.js";
import { getWalletInfo } from "../services/datasika.js";
import { listRecentOrders, getAdminStats, markOrderRefunded, retryOrder, getOrderByReference } from "../models/orders.model.js";
import { getBalance as getDataMartBalance, getPackages } from "../services/datamart.js";
import { listOrdersForExport } from "../models/orders.model.js";
import { getPasswordHash, savePasswordHash } from "../services/adminPassword.js";
import { getSuppliers, saveSuppliers } from "../services/suppliers.js";
import { listRefusedNumbers, removeRefusedNumber } from "../models/refused.model.js";
import { refreshOrder } from "../services/fulfilment.js";
const router = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Try again later." },
});

// Public: no requireAdmin yet, this IS the login
router.post("/login", loginLimiter, async (req, res) => {
  const { email, password } = req.body ?? {};
  const expectedEmail = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const hash = await getPasswordHash().catch((error) => {
    console.error("admin login failed:", error.message);
    return "";
  });
  const secret = (process.env.JWT_SECRET ?? "").trim();

  if (!expectedEmail || !hash || secret.length < 32) {
    return res.status(503).json({ message: "Admin is not configured." });
  }
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Email and password required." });
  }
  if (email.trim().toLowerCase() !== expectedEmail) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const ok = await bcrypt.compare(password, hash);
  if (!ok) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const token = jwt.sign({ sub: "admin" }, secret + hash, { expiresIn: "12h" });
  res.json({ token });
});

// Everything below this line needs a valid token
router.use(requireAdmin);

router.get("/bundles", async (req, res) => {
  try {
    const bundles = await getAllBundlesAdmin();
    res.json({ bundles });
  } catch (error) {
    console.error("admin listBundles failed:", error.message);
    res.status(500).json({ message: "Could not load bundles." });
  }
});

router.patch("/bundles/:id", async (req, res) => {
  try {
    const { price, active } = req.body ?? {};

    if (price !== undefined && (typeof price !== "number" || price <= 0)) {
      return res.status(400).json({ message: "Price must be a positive number." });
    }
    if (active !== undefined && typeof active !== "boolean") {
      return res.status(400).json({ message: "Active must be true or false." });
    }

    const updated = await updateBundle(req.params.id, { price, active });
    if (!updated) return res.status(404).json({ message: "Bundle not found." });
    res.json({ bundle: updated });
  } catch (error) {
    console.error("admin updateBundle failed:", error.message);
    res.status(500).json({ message: "Could not update bundle." });
  }
});

router.get("/stats", async (req, res) => {
  try {
    const stats = await getAdminStats();
    res.json(stats);
  } catch (error) {
    console.error("admin stats failed:", error.message);
    res.status(500).json({ message: "Could not load stats." });
  }
});

router.get("/wallet", async (req, res) => {
  try {
    const wallet = await getWalletInfo();
    if (!wallet.ok) return res.status(502).json({ message: "Could not reach Data Sika wallet." });
    res.json({ wallet });
  } catch (error) {
    console.error("admin wallet failed:", error.message);
    res.status(500).json({ message: "Could not load wallet." });
  }
});

router.get("/datamart-wallet", async (req, res) => {
  const wallet = await getDataMartBalance();
  if (!wallet.ok) return res.status(502).json({ message: wallet.error });
  res.json({ wallet });
});

router.post("/datamart-import", async (req, res) => {
  try {
    const summary = [];
    for (const network of ["MTN", "Telecel", "AirtelTigo"]) {
      const offers = await getPackages(network);
      const added = await saveDataMartOffers(network, offers);
      summary.push(`${network}: ${offers.length} offers, ${added} new`);
    }
    res.json({ summary: summary.join(" · ") });
  } catch (error) {
    console.error("datamart import failed:", error.message);
    res.status(502).json({ message: error.message });
  }
});

router.post("/password", loginLimiter, async (req, res) => {
  try {
    const { current, next } = req.body ?? {};
    if (typeof current !== "string" || typeof next !== "string" || next.length < 10 || Buffer.byteLength(next) > 72) {
      return res.status(400).json({ message: "The new password needs 10 to 72 characters." });
    }
    // 400, not 401: a 401 would sign you out of the page.
    if (!(await bcrypt.compare(current, await getPasswordHash()))) {
      return res.status(400).json({ message: "Your current password is wrong." });
    }
    await savePasswordHash(await bcrypt.hash(next, 12));
    res.json({ ok: true });
  } catch (error) {
    console.error("admin password change failed:", error.message);
    res.status(500).json({ message: "Could not change the password. Did you run admin-settings.sql?" });
  }
});

router.get("/suppliers", async (req, res) => {
  try {
    res.json({ suppliers: await getSuppliers() });
  } catch (error) {
    console.error("get suppliers failed:", error.message);
    res.status(500).json({ message: "Could not load suppliers." });
  }
});

router.patch("/suppliers", async (req, res) => {
  try {
    const { datasika, datamart } = req.body ?? {};
    if (typeof datasika !== "boolean" || typeof datamart !== "boolean") {
      return res.status(400).json({ message: "Invalid choice." });
    }
    if (!datasika && !datamart) {
      return res.status(400).json({ message: "Keep at least one supplier on." });
    }
    await saveSuppliers({ datasika, datamart });
    res.json({ suppliers: { datasika, datamart } });
  } catch (error) {
    console.error("save suppliers failed:", error.message);
    res.status(500).json({ message: "Could not save." });
  }
});

router.get("/refused", async (req, res) => {
  try {
    res.json({ numbers: await listRefusedNumbers() });
  } catch (error) {
    console.error("list refused failed:", error.message);
    res.status(500).json({ message: "Could not load the list. Did you run refused-numbers.sql?" });
  }
});

router.post("/refused/remove", async (req, res) => {
  try {
    const { phone, supplier } = req.body ?? {};
    await removeRefusedNumber(String(phone ?? ""), String(supplier ?? ""));
    res.json({ ok: true });
  } catch (error) {
    console.error("remove refused failed:", error.message);
    res.status(500).json({ message: "Could not remove it." });
  }
});

router.get("/ping", (req, res) => res.json({ ok: true }));

router.get("/orders", async (req, res) => {
  try {
    const { status, search, limit } = req.query;
    const orders = await listRecentOrders({ status, search, limit });
    res.json({ orders });
  } catch (error) {
    console.error("admin listOrders failed:", error.message);
    res.status(500).json({ message: "Could not load orders." });
  }
});

function csvCell(value) {
  let text = value instanceof Date ? value.toISOString() : String(value ?? "");
  // Stop a customer's "name" from running as a formula when the file is opened in Excel.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replaceAll('"', '""')}"`;
}

router.get("/orders-export", async (req, res) => {
  try {
    const date = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(value ?? "") ? value : null);
    const rows = await listOrdersForExport(date(req.query.from), date(req.query.to));
    const headings = ["reference", "created_at", "paid_at", "delivered_at", "network", "bundle_label", "phone",
      "customer_name", "amount", "paid_amount", "status", "provider", "datasika_order_id", "datamart_order_id",
      "refund_status", "refunded_at", "refunded_by", "refund_note", "last_error"];
    const lines = [headings, ...rows.map((row) => headings.map((key) => row[key]))];
    res.type("text/csv").send(lines.map((line) => line.map(csvCell).join(",")).join("\r\n"));
  } catch (error) {
    console.error("admin export failed:", error.message);
    res.status(500).json({ message: "Could not export orders." });
  }
});

router.post("/orders/:reference/refund", async (req, res) => {
  try {
    const reference = String(req.params.reference).trim().toUpperCase();
    const note = String(req.body?.note ?? "").trim().slice(0, 200) || null;
    const updated = await markOrderRefunded(reference, (process.env.ADMIN_EMAIL ?? "admin").trim(), note);
    if (!updated) return res.status(404).json({ message: "Order not found or doesn't need a refund." });
    res.json({ order: updated });
  } catch (error) {
    console.error("admin refund failed:", error.message);
    res.status(500).json({ message: "Could not mark order refunded." });
  }
});
router.post("/orders/:reference/retry", async (req, res) => {
  try {
    const reference = String(req.params.reference).trim().toUpperCase();
    const reset = await retryOrder(reference);
    if (!reset) {
      return res.status(404).json({ message: "Order not found, not failed, or already marked refunded." });
    }

    let order = await getOrderByReference(reference);
    order = await refreshOrder(order); // attempt delivery right now instead of waiting for the next reconcile cycle

    res.json({
      order: {
        reference: order.reference,
        status: order.status,
        last_error: order.last_error,
        refund_status: order.refund_status,
      },
    });
  } catch (error) {
    console.error("admin retry failed:", error.message);
    res.status(500).json({ message: "Could not retry order." });
  }
});
export default router;