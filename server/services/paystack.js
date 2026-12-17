const BASE_URL = "https://api.paystack.co";

export async function initializeTransaction({ email, amount, reference, callbackUrl }) {
  const res = await fetch(`${BASE_URL}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${(process.env.PAYSTACK_SECRET_KEY ?? "").trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount: Math.round(amount * 100),
      currency: "GHS",
      reference,
      callback_url: callbackUrl,
    }),
  });

  const body = await res.json().catch(() => null);

  if (!res.ok || !body?.status) {
    throw new Error(`Paystack initialize failed (${res.status}): ${body?.message ?? "no message"}`);
  }

  return body.data.authorization_url;
}
//
export async function verifyTransaction(reference) {
  const res = await fetch(`${BASE_URL}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${(process.env.PAYSTACK_SECRET_KEY ?? "").trim()}` },
  });
  const body = await res.json().catch(() => null);

  if (res.status === 404) return null; // the customer never reached Paystack
  if (!res.ok || !body?.status) {
    throw new Error(`Paystack verify failed (${res.status}): ${body?.message ?? "no message"}`);
  }
  return body.data;
}