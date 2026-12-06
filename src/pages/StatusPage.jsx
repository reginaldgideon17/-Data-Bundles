import { useState } from "react";
import { BRAND_NAME } from "../data/site.js";

function StatusPage() {
  const [message, setMessage] = useState("");

  function submit(event) {
    event.preventDefault();
    setMessage(`Live order lookup is not connected in this demo. Connect the ${BRAND_NAME} order service to retrieve delivery updates.`);
  }

  return (
    <main className="page-main">
      <div className="page-heading">
        <span className="eyebrow">ORDER TRACKING</span>
        <h1>Where's my data?</h1>
        <p>Enter the recipient number you used to place the order.</p>
      </div>
      <section className="form-panel section-wrap narrow-wrap status-panel">
        <form onSubmit={submit} className="form-stack">
          <label>Recipient phone number<input type="tel" name="phone" placeholder="024 000 0000" required pattern="(\+233|0)[0-9 ]{9,12}" title="Enter a valid Ghanaian phone number." /></label>
          <button className="button button-yellow full-width" type="submit">Check order status <span aria-hidden="true">→</span></button>
        </form>
        {message && <p className="form-notice" role="status">{message}</p>}
        <div className="privacy-note"><span aria-hidden="true">◈</span><p>Only order and delivery details are shown. Payment details remain private.</p></div>
      </section>
    </main>
  );
}

export default StatusPage;
