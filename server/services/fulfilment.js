import { verifyTransaction } from "./paystack.js";
import { buyBundle, getDeliveryStatus } from "./datasika.js";
import {
  getOrderByReference, markPaid, markDelivering, markDelivered, markFailed, recordError,
} from "../models/orders.model.js";

// Errors that mean "this order can never succeed", so we give up on it.
const CUSTOMER_SIDE_ERRORS = new Set([
  "invalid_recipient", "number_not_eligible", "product_unavailable", "dispatch_failed",
]);
const MAX_WAIT_HOURS = 3;

function waitedTooLong(order) {
  return order.paid_at && Date.now() - new Date(order.paid_at).getTime() > MAX_WAIT_HOURS * 60 * 60 * 1000;
}
async function confirmPayment(order) {
  const tx = await verifyTransaction(order.reference);
  if (tx?.status !== "success") return;

  const expected = Math.round(order.amount * 100);
  if (tx.amount !== expected || tx.currency !== "GHS") {
    console.error("Payment mismatch:", order.reference, tx.amount, tx.currency);
    return;
  }
  await markPaid(order.id, tx.amount / 100);
}

// Data Sika says "not yet", so wait before asking again
const RETRY_LATER_ERRORS = new Set(["number_not_verified", "number_check_unavailable"]);
const RETRY_DELAY_MINUTES = 5;

async function deliver(order) {
  // Still in a waiting period? Don't ask Data Sika again yet.
  if (order.next_attempt_at && new Date(order.next_attempt_at) > new Date()) return;

  const result = await buyBundle({
    productId: order.datasika_product_id,
    recipient: order.phone,
    idempotencyKey: order.reference,
  });
  

  if (result.ok) return markDelivering(order.id, result.orderId);
  if (CUSTOMER_SIDE_ERRORS.has(result.error)) return markFailed(order.id, result.error);
  // Waited long enough? Give up. markFailed also flags the order as needing a refund.
  if (waitedTooLong(order)) {
    return markFailed(order.id, `${result.error} (gave up after ${MAX_WAIT_HOURS}h)`);
  }

  const delay = RETRY_LATER_ERRORS.has(result.error) ? RETRY_DELAY_MINUTES : 1;
  return recordError(order.id, `${result.status} ${result.error}`, delay);
}

async function checkDelivery(order) {
  const status = await getDeliveryStatus(order.datasika_order_id);
  if (status === "delivered") await markDelivered(order.id);
  else if (status === "failed" || status === "refunded") await markFailed(order.id, `datasika_${status}`);
}

export async function refreshOrder(order) {
  let current = order;

  if (current.status === "pending_payment") {
    await confirmPayment(current);
    current = await getOrderByReference(current.reference);
  }
  if (current.status === "paid") {
    await deliver(current);
    current = await getOrderByReference(current.reference);
  }
  if (current.status === "delivering" && current.datasika_order_id) {
    await checkDelivery(current);
    current = await getOrderByReference(current.reference);
  }
  return current;
}