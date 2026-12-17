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
//
// Returns:
//   { ok: true, servable, recommendation, message }           — a real answer
//   { ok: false, busy: true,  reason }                        — couldn't check, NOT a refusal
//   { ok: false, busy: false, reason }                        — some other failure
export async function verifyNumber(phone) {
  if (MOCK) return { ok: true, servable: true };

  const attempt = async () => {
    const res = await fetch(`${BASE_URL}/verify-number`, {
      method: "POST",
      headers: headers(),
      body: JSON.stringify({ phoneNumber: phone }),
    });
    const body = await res.json().catch(() => null);
    console.log("DataMart verify-number:", phone, res.status, JSON.stringify(body));
    return { res, body };
  };

  try {
    let { res, body } = await attempt();

    // DataMart's own docs: a 503 here means their probe is temporarily overloaded —
    // just retry. Checking costs nothing, so try a couple of times before giving up.
    const delaysMs = [1500, 3000];
    for (const delay of delaysMs) {
      if (res.status !== 503) break;
      await new Promise((r) => setTimeout(r, delay));
      ({ res, body } = await attempt());
    }

    if (res.status === 429) {
      // Genuine rate limit (2 real checks/min per key) — retrying instantly won't help.
      return { ok: false, busy: true, reason: "rate_limited" };
    }
    if (res.status === 503) {
      return { ok: false, busy: true, reason: "probe_overloaded" };
    }
    if (!res.ok || !body?.data) {
      return { ok: false, busy: false, reason: `http_${res.status}` };
    }

    return {
      ok: true,
      servable: body.data.servable === true,
      recommendation: body.data.recommendation ?? null,
      message: body.data.message ?? null,
    };
  } catch (err) {
    console.error("DataMart verify-number threw:", err.message);
    return { ok: false, busy: true, reason: "network_error" };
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

// Read-only calls (balance, packages) cost nothing, so they run even when DELIVERY_MODE isn't "live".
export async function getBalance() {
  if (!API_KEY) return { ok: false, error: "DATAMART_API_KEY is not set." };

  try {
    const res = await fetch(`${BASE_URL}/balance`, { headers: headers() });
    const body = await res.json().catch(() => null);
    const balance = Number(body?.data?.balance);
    if (!res.ok || !Number.isFinite(balance)) {
      console.error("DataMart balance:", res.status, JSON.stringify(body));
      return { ok: false, error: body?.message ?? `DataMart replied ${res.status}.` };
    }
    return { ok: true, balance, currency: body.data.currency ?? "GHS" };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

// DataMart's own offers for one of our networks: [{ sizeGb, cost }]
export async function getPackages(network) {
  if (!API_KEY) throw new Error("DATAMART_API_KEY is not set.");

  const res = await fetch(`${BASE_URL}/data-packages?network=${NETWORK_MAP[network]}`, { headers: headers() });
  const body = await res.json().catch(() => null);
  console.log("DataMart packages:", network, res.status, JSON.stringify(body)?.slice(0, 600));

  const data = body?.data;
  const list = [data, data?.packages, data?.[NETWORK_MAP[network]]].find(Array.isArray);
  if (!res.ok || !list) {
    throw new Error(`${network}: unexpected DataMart reply (${res.status}) ${JSON.stringify(body)?.slice(0, 200)}`);
  }

  const offers = list
    .filter((p) => p.inStock !== false)
    .map((p) => ({ sizeGb: Number(p.capacity), cost: Number(p.price) }))
    // DataMart has sent junk prices (e.g. 5e+31). Skip anything impossible so one bad row can't stop the import.
    .filter((p) => p.sizeGb > 0 && p.cost > 0 && p.cost < 10000);

  if (list.length && !offers.length) {
    throw new Error(`${network}: couldn't read DataMart's packages ${JSON.stringify(list[0]).slice(0, 200)}`);
  }
  return offers;
}