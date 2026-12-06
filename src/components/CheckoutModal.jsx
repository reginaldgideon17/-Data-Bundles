import { useState } from "react";
import { BRAND_NAME } from "../data/site.js";

function CheckoutModal({ network, plan, onClose }) {
  const [message, setMessage] = useState("");

  function submit(event) {
    event.preventDefault();
    setMessage(`This checkout preview is ready. Connect the ${BRAND_NAME} payment service to place a live order.`);
  }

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
        <form onSubmit={submit} className="form-stack">
          <label>
            Recipient phone number
            <input type="tel" name="phone" placeholder="024 000 0000" autoComplete="tel" required pattern="(\+233|0)[0-9 ]{9,12}" title="Enter a valid Ghanaian phone number." />
          </label>
          <label>
            Your name <span className="optional">(optional)</span>
            <input type="text" name="name" placeholder="Name" autoComplete="name" />
          </label>
          <button className="button button-yellow full-width" type="submit">
            Continue to payment · GH₵{plan.price} <span aria-hidden="true">→</span>
          </button>
        </form>
        {message && <p className="form-notice" role="status">{message}</p>}
        <p className="fine-print">Please confirm the recipient number before continuing.</p>
      </section>
    </div>
  );
}

export default CheckoutModal;
