import { useState,useEffect } from "react";
import CheckoutModal from "./CheckoutModal.jsx";
import { BRAND_NAME, paths } from "../data/site.js";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";





function BundleCatalog({ network, pageClass }) {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [bundles, setBundles] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [slow, setSlow] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let ignore = false;
    setStatus("loading");
    setSlow(false);
    // The server can take a while to wake up, so say so after a few seconds.
    const timer = setTimeout(() => setSlow(true), 5000);

    fetch(`${API}/api/bundles`)
      .then((res) => {
        if (!res.ok) throw new Error(`Server replied ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (ignore) return;
        // Keep only the bundles for this network
        setBundles(data.bundles.filter((b) => b.network === network.name));
        setStatus("ready");
      })
      .catch((err) => {
        console.error("Failed to load bundles:", err);
        if (!ignore) setStatus("error");
      })
      .finally(() => clearTimeout(timer));

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [network.name, attempt]);

  return (
    <main className={`page-main network-page ${pageClass}`}>
      <div className="page-heading network-heading">
        <div className="network-heading-inner">
          <a className="back-link" href={paths.home}>← All services</a>
          <div className="network-heading-main">
            <span className={`network-heading-logo ${network.color}`} aria-hidden="true">
              {network.name === "AirtelTigo" ? "AT" : network.name === "Telecel" ? "T" : "M"}
            </span>
            <div className="network-heading-copy">
              <span className="eyebrow">{network.name.toUpperCase()} DATA</span>
              <h1>{network.title}</h1>
              <p>{network.description} Choose a bundle below to get started.</p>
            </div>
          </div>
          <div className="network-heading-highlights" aria-label="Service features">
            <span>✓ Secure checkout</span>
            <span>↗ Fast delivery</span>
          </div>
        </div>
      </div>
      <section className="section-wrap catalog-section">
        <div className="catalog-heading">
          <div><span className="eyebrow">AVAILABLE BUNDLES</span><h2>Find your fit</h2></div>
          <span className="catalog-count">{status === "ready" && <>{bundles.length} plans <span>·</span> </>}{network.label}</span>
        </div>
        {status === "loading" && (
          <div className="checkout-checking" role="status">
            <span className="checkout-spinner" aria-hidden="true" />
            <div>
              <strong>Loading {network.name} bundles…</strong>
              <small>{slow ? "The server is waking up. This can take up to a minute." : "Just a moment."}</small>
            </div>
          </div>
        )}
        {status === "error" && (
          <div role="alert">
            <p>We couldn't load the bundles. Check your connection and try again.</p>
            <button className="button button-yellow" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
          </div>
        )}
        {status === "ready" && bundles.length === 0 && <p>No {network.name} bundles are available right now.</p>}
        <div className="bundle-grid">
          {bundles.map((bundle) => {
            const plan = { id: bundle.id, label: bundle.size_label, price: bundle.price };
            return (
              <article className="bundle-card" key={bundle.id}>
                <div className="bundle-top">
                  <span className={`network-symbol small ${network.color}`}>
                    {network.name === "AirtelTigo" ? "AT" : network.name.slice(0, 1)}
                  </span>
                  <span className="bundle-type">DATA</span>
                  {bundle.note && <span className="pill">{bundle.note}</span>}
                </div>
                <div className="bundle-size">{bundle.size_label}</div>
                <div className="bundle-caption">{network.label} bundle</div>
                <div className="bundle-bottom">
                  <strong>GH₵{bundle.price}</strong>
                  <button className="button button-small" onClick={() => setSelectedPlan(plan)}>
                    Buy now <span aria-hidden="true">→</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        <p className="catalog-note">Prices shown are from the live {BRAND_NAME} catalog and may change. Orders are typically delivered within 5–30 minutes after payment.</p>
      </section>
      {selectedPlan && <CheckoutModal network={network} plan={selectedPlan} onClose={() => setSelectedPlan(null)} />}
    </main>
  );
}

export default BundleCatalog;