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
}

export async function checkEligibility(recipient) {
  if (MOCK) return { ok: true, canOrder: true };

  const attempt = async () => {
    const res = await fetch(
      `${BASE_URL}/api-eligibility?recipient=${encodeURIComponent(recipient)}&service=data_bundles`,
      { headers: authHeader() }
    );
    const body = await res.json().catch(() => null);
    console.log("Data Sika eligibility check:", recipient, res.status, JSON.stringify(body));
    return { res, body };
  };

  try {
    let { res, body } = await attempt();

    // Up to two short retries if the call itself failed to respond usefully —
    // this is for a flaky/slow API response, not a genuine "not eligible" result.
    // Checking costs nothing, so it's worth trying harder before giving up.
    const delaysMs = [1000, 2000];
    for (const delay of delaysMs) {
      if (res.ok && body) break;
      await new Promise((r) => setTimeout(r, delay));
      ({ res, body } = await attempt());
    }

    if (!res.ok || !body) return { ok: false };
    return { ok: true, canOrder: body.can_order_now === true, raw: body };
  } catch (err) {
    console.error("Eligibility check threw:", err.message);
    return { ok: false };
  }
}

// Kept for reference. No longer called before checkout — low wallet balance now
// surfaces as an insufficient_balance failure after payment instead of blocking
// checkout up front.
export async function getSpendableBalance() {
  if (MOCK) return { ok: true, spendable: Infinity };

  try {
    const res = await fetch(`${BASE_URL}/api-wallet`, { headers: authHeader() });
    const body = await res.json().catch(() => null);
    if (!res.ok || typeof body?.balance !== "number") return { ok: false };

    const cap = typeof body.cap_remaining === "number" ? body.cap_remaining : Infinity;
    return { ok: true, spendable: Math.min(body.balance, cap) };
  } catch {
    return { ok: false };
  }
}

// Full wallet info for the admin dashboard
export async function getWalletInfo() {
  if (MOCK) return { ok: true, balance: 0, currency: "GHS", spend_cap: null, cap_remaining: null };

  try {
    const res = await fetch(`${BASE_URL}/api-wallet`, { headers: authHeader() });
    const body = await res.json().catch(() => null);
    if (!res.ok || typeof body?.balance !== "number") return { ok: false };
    return {
      ok: true,
      balance: body.balance,
      currency: body.currency ?? "GHS",
      spend_cap: body.spend_cap ?? null,
      cap_remaining: body.cap_remaining ?? null,
    };
  } catch {
    return { ok: false };
  }
}

// Texts the admin's own phone when a paid order needs attention (refund, etc.)
export async function sendAdminSms(message) {
  const phone = (process.env.ADMIN_PHONE ?? "").trim();
  if (!phone) {
    console.warn("ADMIN_PHONE is not set — skipping admin SMS.");
    return;
  }

  if (MOCK) {
    console.log("[mock SMS] would text admin:", message);
    return;
  }

  try {
    const res = await fetch(`${BASE_URL}/api-send-sms`, {
      method: "POST",
      headers: {
        ...authHeader(),
        "Idempotency-Key": `admin-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ to: phone, message: message.slice(0, 450) }),
    });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      console.error("Admin SMS rejected:", res.status, JSON.stringify(body));
    } else {
      console.log("Admin SMS sent:", JSON.stringify(body));
    }
  } catch (err) {
    console.error("Failed to send admin SMS (network error):", err.message);
  }
}

export async function getDeliveryStatus(orderId) {
  if (MOCK || String(orderId).startsWith("MOCK-")) return "delivered";

  const res = await fetch(`${BASE_URL}/api-order-status?order_id=${encodeURIComponent(orderId)}`, {
    headers: authHeader(),
  });
  const body = await res.json().catch(() => null);

  if (!res.ok || !body?.status) {
    throw new Error(`Data Sika status check failed (${res.status})`);
  }
  return String(body.status).toLowerCase();
}