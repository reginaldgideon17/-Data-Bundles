import { useState, useEffect, useRef } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

function CheckoutModal({ network, plan, onClose }) {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [slow, setSlow] = useState(false);
  const closed = useRef(false);

  // Don't send someone to payment after they've closed the window.
  useEffect(() => {
    closed.current = false;
    return () => { closed.current = true; };
  }, []);

  useEffect(() => {
    if (!loading) return setSlow(false);
    const timer = setTimeout(() => setSlow(true), 7000);
    return () => clearTimeout(timer);
  }, [loading]);
  const networkSymbol = network.name === "AirtelTigo" ? "AT" : network.name === "Telecel" ? "T" : "M";

  async function handleSubmit(e, acceptDelay = false) {
    e?.preventDefault();
    if (loading && !acceptDelay) return;
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bundle_id: plan.id, phone, name, accept_delay: acceptDelay }),
      });

      const data = await res.json();
      if (closed.current) return;

      // A new number: the customer must agree to the wait before paying.
      if (res.status === 409 && data.confirm) {
        if (window.confirm(data.confirm)) return handleSubmit(null, true);
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError(data.message || "Something went wrong");
        setLoading(false);
        return;
      }

      // Success: send the customer to Paystack
      window.location.assign(data.authorization_url);
    } catch {
      setError("Network error. Try again.");
      setLoading(false);
    }
  } // <- handleSubmit ends here

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className={`modal-card checkout-card checkout-${network.color}`} role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <header className="checkout-header">
          <div className="checkout-header-top">
            <span>SECURE CHECKOUT</span>
            <button className="modal-close" onClick={onClose} aria-label="Close checkout">×</button>
          </div>
          <div className="checkout-brand-row">
            <span className={`checkout-network-logo ${network.color}`} aria-hidden="true">{networkSymbol}</span>
            <div>
              <h2 id="checkout-title">{network.title}</h2>
              <p>{plan.label} bundle <span>·</span> {network.label}</p>
            </div>
            <strong>GH₵{plan.price}</strong>
          </div>
          <div className="checkout-benefits">
            <span>✓ Secure payment</span>
            <span>↗ Fast delivery</span>
            <span>◎ Order updates</span>
          </div>
        </header>

        <div className="checkout-content">
          <form id="checkout-form" onSubmit={handleSubmit} className="checkout-form">
            <div className="checkout-phone-card">
              <div className="checkout-field-heading">
                <span aria-hidden="true">☎</span>
                <div>
                  <strong>Recipient number</strong>
                  <small>We'll send the bundle here</small>
                </div>
              </div>
              <label className="checkout-phone-input">
                <span aria-hidden="true">☎</span>
                <span className="checkout-sr-only">Recipient phone number</span>
                <input
                  type="tel"
                  name="phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="024 000 0000"
                  autoComplete="tel"
                  required
                  pattern="(\+233|0)[0-9 ]{9,12}"
                  title="Enter a valid Ghanaian phone number."
                />
              </label>
            </div>
            <label className="checkout-name-input">
              Your name <span className="optional">(optional)</span>
              <input
                type="text"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Name"
                autoComplete="name"
              />
            </label>
          </form>
          {loading && (
            <div className="checkout-checking" role="status">
              <span className="checkout-spinner" aria-hidden="true" />
              <div>
                <strong>{slow ? "Still verifying your number…" : "Verifying your number…"}</strong>
                <small>{slow ? "This can take up to a minute. Please keep this window open." : "Checking that we can deliver to it. You haven't been charged."}</small>
              </div>
            </div>
          )}
          {error && <p className="form-notice checkout-error" role="alert">{error}</p>}
        </div>

        <footer className="checkout-footer">
          <button className="button button-yellow full-width" type="submit" form="checkout-form" disabled={loading}>
            {loading ? "Verifying number…" : <>Continue to payment · GH₵{plan.price} <span aria-hidden="true">→</span></>}
          </button>
          <p className="fine-print">Please confirm the recipient number before continuing.</p>
        </footer>
      </section>
    </div>
  );
}

export default CheckoutModal;