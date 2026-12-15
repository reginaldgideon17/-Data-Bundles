const API_KEY = (process.env.DATAMART_API_KEY ?? "").trim();
const BASE_URL = (process.env.DATAMART_BASE_URL ?? "https://api.datamartgh.shop/api/developer").trim();
const isLive = (process.env.DELIVERY_MODE ?? "").trim() === "live";
const MOCK = !isLive;

// Our network names -> DataMart's. AirtelTigo's is genuinely called AT_PREMIUM in their API.
const NETWORK_MAP = { MTN: "YELLO", Telecel: "TELECEL", AirtelTigo: "AT_PREMIUM" };

function headers(extra = {}) {
  return { "X-API-Key": API_KEY, "Content-Type": "application/json", ...extra };
}

// MTN-only, non-charging pre-check. Tells us if DataMart thinks the number is servable,
// and if not, a concrete recommendation ("sell_any" vs "activate_first").
export async function verifyNumber(phone) {
  if (MOCK) return { ok: true, servable: true };

  try {
    const res = await fetch(`${BASE_URL}/verify-number`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ phoneNumber: phone }),
    });
    const body = await res.json().catch(() => null);
    console.log("DataMart verify-number:", phone, res.status, JSON.stringify(body));

    // Rate-limited or temporarily down — treat as "couldn't check", not "not servable".
    if (res.status === 429 || res.status === 503 || !res.ok || !body?.data) {
      return { ok: false };
    }

    return {
      ok: true,
      servable: body.data.servable === true,
      recommendation: body.data.recommendation ?? null,
      message: body.data.message ?? null,
    };
  } catch (err) {
    console.error("DataMart verify-number threw:", err.message);
    return { ok: false };
  }
}

// Actually buys a bundle through DataMart. Used as a fallback when Data Sika can't deliver.
export async function buyBundle({ network, capacityGb, phone, idempotencyKey }) {
  const dmNetwork = NETWORK_MAP[network];
  if (!dmNetwork || !capacityGb) {
    return { ok: false, error: "no_datamart_mapping" };
  }

  if (MOCK) return { ok: true, orderId: `MOCK-DM-${idempotencyKey}` };

  try {
    const res = await fetch(`${BASE_URL}/purchase`, {
      method: "POST",
      headers: headers({ "X-Idempotency-Key": idempotencyKey }),
      body: JSON.stringify({
        phoneNumber: phone,
        network: dmNetwork,
        capacity: String(capacityGb),
        gateway: "wallet",
      }),
    });
    const body = await res.json().catch(() => null);
    console.log("DataMart purchase:", phone, dmNetwork, capacityGb, res.status, JSON.stringify(body));

    if (res.ok && body?.data?.orderReference) {
      return { ok: true, orderId: body.data.orderReference };
    }

    return { ok: false, status: res.status, error: body?.message ?? `http_${res.status}` };
  } catch (err) {
    console.error("DataMart purchase threw:", err.message);
    return { ok: false, error: "network_error" };
  }
}

export async function getOrderStatus(reference) {
  if (MOCK || String(reference).startsWith("MOCK-DM-")) return "completed";

  const res = await fetch(`${BASE_URL}/order-status/${encodeURIComponent(reference)}`, {
    headers: headers(),
  });
  const body = await res.json().catch(() => null);

  if (!res.ok || !body?.data?.orderStatus) {
    throw new Error(`DataMart status check failed (${res.status})`);
  }
  return String(body.data.orderStatus).toLowerCase();
}

export async function getBalance() {
  if (MOCK) return { ok: true, balance: 0, currency: "GHS" };

  try {
    const res = await fetch(`${BASE_URL}/balance`, { headers: headers() });
    const body = await res.json().catch(() => null);
    if (!res.ok || typeof body?.data?.balance !== "number") return { ok: false };
    return { ok: true, balance: body.data.balance, currency: body.data.currency ?? "GHS" };
  } catch {
    return { ok: false };
  }
}