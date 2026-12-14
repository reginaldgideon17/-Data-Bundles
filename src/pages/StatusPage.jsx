import { useState, useEffect } from "react";
import { SUPPORT_EMAIL } from "../data/site.js";
const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

function StatusPage() {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref") || params.get("reference") || params.get("trxref");

  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("Checking your order…");
  const [typed, setTyped] = useState("");
  const networkName = order?.network || "";
  const networkKey = networkName.toLowerCase();
  const networkTone = networkKey.includes("telecel")
    ? "telecel"
    : networkKey.includes("tigo")
      ? "tigo"
      : networkKey.includes("mtn")
        ? "mtn"
        : "";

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
        <div className="page-heading tracking-heading">
          <span className="eyebrow">ORDER TRACKING</span>
          <h1>Where's my data?</h1>
          <p>Enter your order reference (it starts with RD-).</p>
        </div>
        <section className="form-panel section-wrap narrow-wrap status-panel status-lookup-panel">
          <div className="status-panel-intro">
            <span className="status-panel-icon" aria-hidden="true">⌕</span>
            <div>
              <h2>Look up your order</h2>
              <p>Your reference is included in your payment confirmation.</p>
            </div>
          </div>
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
      <div className="page-heading tracking-heading">
        <span className="eyebrow">ORDER TRACKING</span>
        <h1>Where's my data?</h1>
        <p>Reference: <strong>{ref}</strong></p>
      </div>
      <section className="form-panel section-wrap narrow-wrap status-panel status-result-panel">
        <div className={`status-message status-message-${order?.status || "checking"}`} role="status">
          <span className="status-message-icon" aria-hidden="true">
            {order?.status === "delivered" ? "✓" : order?.status === "failed" ? "!" : "…"}
          </span>
          <div>
            <span className="status-message-label">ORDER UPDATE</span>
            <p>{message}</p>
          </div>
        </div>
        {order && (
          <dl className="status-order-details">
            <div>
              <dt>Network</dt>
              <dd><span className={`status-network${networkTone ? ` status-network-${networkTone}` : ""}`}>{networkName}</span></dd>
            </div>
            <div><dt>Bundle</dt><dd>{order.bundle}</dd></div>
            <div><dt>Amount</dt><dd>GH₵{order.amount}</dd></div>
            <div><dt>Recipient</dt><dd>{order.phone}</dd></div>
          </dl>
        )}
        {order?.status === "failed" && (
          <p className="status-support-note">
            Questions about your refund? Email{" "}
            <a href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`Order ${ref}`)}`}>
              {SUPPORT_EMAIL}
            </a>{" "}
            and include your reference <strong>{ref}</strong>.
          </p>
        )}
        <div className="privacy-note"><span aria-hidden="true">◈</span><p>Only order and delivery details are shown. Payment details remain private.</p></div>
      </section>
    </main>
  );
}

export default StatusPage;