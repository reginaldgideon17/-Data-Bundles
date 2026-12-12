import { useState } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

function CheckoutModal({ network, plan, onClose }) {
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bundle_id: plan.id, phone, name }),
      });

      const data = await res.json();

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
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <button className="modal-close" onClick={onClose} aria-label="Close checkout">×</button>
        <span className="eyebrow">SECURE CHECKOUT</span>
        <h2 id="checkout-title">Almost connected.</h2>
        <p className="modal-summary">{network.name} · {plan.label} · <strong>GH₵{plan.price}</strong></p>
        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Recipient phone number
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
          <label>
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
          <button className="button button-yellow full-width" type="submit" disabled={loading}>
            {loading ? "Please wait…" : <>Continue to payment · GH₵{plan.price} <span aria-hidden="true">→</span></>}
          </button>
        </form>
        {error && <p className="form-notice" role="alert">{error}</p>}
        <p className="fine-print">Please confirm the recipient number before continuing.</p>
      </section>
    </div>
  );
}

export default CheckoutModal;