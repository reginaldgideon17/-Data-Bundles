import { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

function StatusPage() {
  const ref = new URLSearchParams(window.location.search).get("ref");
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("Checking your order…");

  useEffect(() => {
    if (!ref) {
      setMessage("Missing order reference.");
      return;
    }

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
        else if (s === "paid" || s === "delivering") setMessage("Payment received. Sending your data…");
        else if (s === "delivered") setMessage("Delivered! Enjoy your data.");
        else if (s === "failed") setMessage("Something went wrong. Contact support with your reference.");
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

  return (
    <main className="page-main">
      <div className="page-heading">
        <span className="eyebrow">ORDER TRACKING</span>
        <h1>Where's my data?</h1>
        {ref && <p>Reference: <strong>{ref}</strong></p>}
      </div>
      <section className="form-panel section-wrap narrow-wrap status-panel">
        <p className="form-notice" role="status">{message}</p>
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