import crypto from "crypto";
import { getOrderByReference } from "../models/orders.model.js";
import { refreshOrder } from "../services/fulfilment.js";

export async function paystackWebhook(req, res) {
  // req.body is a raw Buffer here (see app.js)
  const signature = req.get("x-paystack-signature") ?? "";
  const expected = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY)
    .update(req.body)
    .digest("hex");

  const a = Buffer.from(signature, "hex");
  const b = Buffer.from(expected, "hex");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.sendStatus(401); // not from Paystack
  }

  res.sendStatus(200); // answer quickly, then do the work
  console.log("webhook received:", req.body.toString("utf8").slice(0, 120));
  try {
    const event = JSON.parse(req.body.toString("utf8"));
    if (event.event !== "charge.success") return;

    const reference = String(event.data?.reference ?? "").toUpperCase();
    const order = await getOrderByReference(reference);
    if (order) await refreshOrder(order);
  } catch (error) {
    console.error("webhook error:", error.message);
  }
}