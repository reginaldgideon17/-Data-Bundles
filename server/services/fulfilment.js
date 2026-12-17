import { verifyTransaction } from "./paystack.js";
import { buyBundle, getDeliveryStatus, sendAdminSms } from "./datasika.js";
import {
  buyBundle as datamartBuyBundle,
  getOrderStatus as datamartGetOrderStatus,
  verifyNumber as datamartVerifyNumber,
} from "./datamart.js";
import { saveRefusedNumber } from "../models/refused.model.js";
import { getSuppliers } from "./suppliers.js";
import {
  getOrderByReference, markPaid, markDelivering, markDelivered, markFailed, recordError,
} from "../models/orders.model.js";

// These mean "stop now, flag for refund" — never retried, even after a wallet top-up.
const IMMEDIATE_FAIL_ERRORS = new Set([
  "invalid_recipient", "number_not_eligible", "product_unavailable", "dispatch_failed",
  "number_not_verified",
  "insufficient_balance", "spend_cap_exceeded",
  "invalid_amount", "network_not_allowed_for_key", "service_not_enabled_for_key",
  "key_expired", "key_revoked", "key_suspended", "key_inactive",
  "ip_not_allowed", "api_access_disabled",
]);

// Data Sika's own docs say these are transient — worth a few short retries.
const RETRY_BRIEFLY_ERRORS = new Set([
  "request_in_progress", "rate_limited", "number_check_unavailable",
  "system_offline", "purchase_failed", "api_temporarily_disabled",
  "service_unavailable", "team_check_failed",
]);

const RETRY_DELAY_MINUTES = 2;
const MAX_WAIT_MINUTES = 30;

function waitedTooLong(order) {
  return order.paid_at && Date.now() - new Date(order.paid_at).getTime() > MAX_WAIT_MINUTES * 60 * 1000;
}

async function notifyRefundNeeded(order, reason) {
  if (!order.paid_at) return; // never charged, nothing to refund
  const msg = `Refund needed: ${order.reference} ${order.network} ${order.bundle_label} to ${order.phone}. Reason: ${reason}.`;
  try { await sendAdminSms(msg); } catch (err) { console.error("notifyRefundNeeded failed:", err.message); }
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

// Tried only after Data Sika has given up on this order. Returns { ok, orderId } or { ok: false, error }.
async function attemptDataMartFallback(order) {
  if (!(await getSuppliers()).datamart) {
    return { ok: false, error: "switched_off" };
  }

  if (!order.bundle_size_gb) {
    return { ok: false, error: "no_datamart_mapping" };
  }

  if (order.network === "MTN") {
    const verify = await datamartVerifyNumber(order.phone);
    // A new number may still receive 1GB: that first purchase is what activates it.
    const activating = verify.recommendation === "activate_first" && Number(order.bundle_size_gb) === 1;
    if (verify.ok && verify.servable === false && !activating) {
      return {
        ok: false,
        error: verify.recommendation === "activate_first" ? "datamart_activate_first" : "datamart_not_servable",
      };
    }
  }

  return datamartBuyBundle({
    network: order.network,
    capacityGb: order.bundle_size_gb,
    phone: order.phone,
    idempotencyKey: `${order.reference}-dm`,
  });
}

async function deliver(order) {
  if (order.next_attempt_at && new Date(order.next_attempt_at) > new Date()) return;

  // Go straight to DataMart if Data Sika is switched off, or doesn't sell this bundle.
  if (!order.datasika_product_id || !(await getSuppliers()).datasika) {
    const direct = await attemptDataMartFallback(order);
    if (direct.ok) {
      return markDelivering(order.id, { provider: "datamart", orderId: direct.orderId });
    }
    await markFailed(order.id, `datamart_${direct.error}`);
    return notifyRefundNeeded(order, `datamart_${direct.error}`);
  }

  const result = await buyBundle({
    productId: order.datasika_product_id,
    recipient: order.phone,
    idempotencyKey: order.reference,
  });

  if (result.ok) return markDelivering(order.id, { provider: "datasika", orderId: result.orderId });

  if (RETRY_BRIEFLY_ERRORS.has(result.error) && !waitedTooLong(order)) {
    return recordError(order.id, `${result.status} ${result.error}`, RETRY_DELAY_MINUTES);
  }

  if (result.error === "number_not_eligible" || result.error === "number_not_verified") {
    await saveRefusedNumber(order.phone, "Data Sika", order.bundle_label);
  }

  // Data Sika is done with this order (an immediate-fail reason, or a retryable one
  // that's dragged on too long). Try DataMart before giving up entirely.
  const fallback = await attemptDataMartFallback(order);
  if (fallback.ok) {
    return markDelivering(order.id, { provider: "datamart", orderId: fallback.orderId });
  }

  const reason = `datasika_${result.error} / datamart_${fallback.error}`;
  await markFailed(order.id, reason);
  return notifyRefundNeeded(order, reason);
}

async function checkDelivery(order) {
  let status;
  try {
    status = order.provider === "datamart"
      ? await datamartGetOrderStatus(order.datamart_order_id)
      : await getDeliveryStatus(order.datasika_order_id);
  } catch (err) {
    console.error("Delivery status check failed:", order.reference, err.message);
    return;
  }

  const delivered = status === "delivered" || status === "completed";
  const failed = status === "failed" || status === "refunded";

  if (delivered) {
    await markDelivered(order.id);
  } else if (failed) {
    await markFailed(order.id, `${order.provider}_${status}`);
    await notifyRefundNeeded(order, `${order.provider}_${status}`);
  }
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
  if (current.status === "delivering" && (current.datasika_order_id || current.datamart_order_id)) {
    await checkDelivery(current);
    current = await getOrderByReference(current.reference);
  }
  return current;
}