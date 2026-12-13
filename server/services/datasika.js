const API_KEY = (process.env.DATASIKA_API_KEY ?? "").trim();
const BASE_URL = (process.env.DATASIKA_BASE_URL ?? "").trim();
const isLive = (process.env.DELIVERY_MODE ?? "").trim() === "live";
const MOCK = !isLive;
const authHeader = () => ({ Authorization: `Bearer ${API_KEY}` });

export async function buyBundle({ productId, recipient, idempotencyKey }) {
  if (MOCK) return { ok: true, orderId: `MOCK-${idempotencyKey}` };

  const res = await fetch(`${BASE_URL}/api-buy-data`, {
    method: "POST",
    headers: {
      ...authHeader(),
      "Idempotency-Key": idempotencyKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ product_id: productId, recipient }),
  });

  const body = await res.json().catch(() => null);

  if ((res.status === 200 || res.status === 202) && body?.order_id) {
    return { ok: true, orderId: body.order_id };
  }
    console.error("Data Sika buy failed:", res.status, JSON.stringify(body));
  return { ok: false, status: res.status, error: body?.error ?? body?.code ?? `http_${res.status}` };
  //return { ok: false, status: res.status, error: body?.error ?? body?.code ?? `http_${res.status}` };
}

export async function checkEligibility(recipient) {
  if (MOCK) return { ok: true, canOrder: true };

  try {
    const res = await fetch(
      `${BASE_URL}/api-eligibility?recipient=${encodeURIComponent(recipient)}&service=data_bundles`,
      { headers: authHeader() }
    );
    const body = await res.json().catch(() => null);
    if (!res.ok || !body) return { ok: false };
    return { ok: true, canOrder: body.can_order_now === true };
  } catch {
    return { ok: false };
  }
}
// How much can this key actually spend right now?
export async function getSpendableBalance() {
  if (MOCK) return { ok: true, spendable: Infinity };

  try {
    const res = await fetch(`${BASE_URL}/api-wallet`, { headers: authHeader() });
    const body = await res.json().catch(() => null);
    if (!res.ok || typeof body?.balance !== "number") return { ok: false };

    // The docs: usable amount = the smaller of balance and cap_remaining (null = no cap)
    const cap = typeof body.cap_remaining === "number" ? body.cap_remaining : Infinity;
    return { ok: true, spendable: Math.min(body.balance, cap) };
  } catch {
    return { ok: false };
  }
}
export async function getDeliveryStatus(orderId) {
  if (MOCK) return "delivered";

  const res = await fetch(`${BASE_URL}/api-order-status?order_id=${encodeURIComponent(orderId)}`, {
    headers: authHeader(),
  });
  const body = await res.json().catch(() => null);

  if (!res.ok || !body?.status) {
    throw new Error(`Data Sika status check failed (${res.status})`);
  }
  return String(body.status).toLowerCase();
}