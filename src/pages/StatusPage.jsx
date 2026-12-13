import { useState, useEffect } from "react";
import { SUPPORT_EMAIL } from "../data/site.js";
const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

function StatusPage() {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref") || params.get("reference") || params.get("trxref");

  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("Checking your order…");
  const [typed, setTyped] = useState("");

  useEffect(() => {
    if (!ref) return;

    let intervalId;

    async function fetchStatus() {
      try {
        const res = await fetch(`${API}/api/orders/${encodeURIComponent(ref)}`);
        const data = await res.json();

        if (!res.ok) {
          setMessage(data.message || "We couldn't find that order.");
          clearInterval(intervalId);
          return;
        }

        const s = data.order.status;
        setOrder(data.order);

        if (s === "pending_payment") setMessage("Waiting for payment…");
        else if (s === "paid" || s === "delivering") setMessage("Payment received. We're sending your data. This usually takes a few minutes."); else if (s === "delivered") setMessage("Delivered! Enjoy your data.");
        else if (s === "failed") setMessage("We couldn't deliver this order. If you were charged, you'll be refunded.");
        else if (s === "abandoned") setMessage("This order was never paid and has expired.");

        if (["delivered", "failed", "abandoned"].includes(s)) {
          clearInterval(intervalId);
        }
      } catch {
        setMessage("Network error. Retrying…");
      }
    }

    fetchStatus();
    intervalId = setInterval(fetchStatus, 5000);

    return () => clearInterval(intervalId);
  }, [ref]);

  // No reference in the address: let the visitor type one
  if (!ref) {
    return (
      <main className="page-main">
        <div className="page-heading">
          <span className="eyebrow">ORDER TRACKING</span>
          <h1>Where's my data?</h1>
          <p>Enter your order reference (it starts with RD-).</p>
        </div>
        <section className="form-panel section-wrap narrow-wrap status-panel">
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              window.location.assign(`/order-status?ref=${encodeURIComponent(typed.trim())}`);
            }}
          >
            <label>
              Order reference
              <input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                placeholder="RD-XXXXXXXXXX"
                required
              />
            </label>
            <button className="button button-yellow full-width" type="submit">
              Check order status <span aria-hidden="true">→</span>
            </button>
          </form>
        </section>
      </main>
    );
  }

  return (
    <main className="page-main">
      <div className="page-heading">
        <span className="eyebrow">ORDER TRACKING</span>
        <h1>Where's my data?</h1>
        <p>Reference: <strong>{ref}</strong></p>
      </div>
      <section className="form-panel section-wrap narrow-wrap status-panel">
        <p className="form-notice" role="status">{message}</p>
            {order?.status === "failed" && (
      <p>
        Questions about your refund? Email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Order ${ref}`)}`}>
          {SUPPORT_EMAIL}
        </a>{" "}
        and include your reference <strong>{ref}</strong>.
      </p>
    )}
        {order && (
          <p>
            {order.network} · {order.bundle} · GH₵{order.amount} · {order.phone}
          </p>
        )}
        <div className="privacy-note"><span aria-hidden="true">◈</span><p>Only order and delivery details are shown. Payment details remain private.</p></div>
      </section>
    </main>
  );
}

export default StatusPage;