import { useState } from "react";
import CheckoutModal from "./CheckoutModal.jsx";
import { BRAND_NAME, paths } from "../data/site.js";

function BundleCatalog({ network, pageClass }) {
  const [selectedPlan, setSelectedPlan] = useState(null);

  return (
    <main className={`page-main network-page ${pageClass}`}>
      <div className="page-heading network-heading">
        <a className="back-link" href={paths.home}>← All services</a>
        <span className="eyebrow">{network.name.toUpperCase()} DATA</span>
        <h1>{network.title}</h1>
        <p>{network.description} Choose a bundle below to get started.</p>
      </div>
      <section className="section-wrap catalog-section">
        <div className="catalog-heading">
          <div><span className="eyebrow">AVAILABLE BUNDLES</span><h2>Find your fit</h2></div>
          <span className="catalog-count">{network.plans.length} plans <span>·</span> {network.label}</span>
        </div>
        <div className="bundle-grid">
          {network.plans.map(([size, price, note]) => {
            const plan = { label: typeof size === "number" ? `${size} GB` : size, price };
            return (
              <article className="bundle-card" key={`${size}-${price}`}>
                <div className="bundle-top">
                  <span className={`network-symbol small ${network.color}`}>{network.name === "AirtelTigo" ? "AT" : network.name.slice(0, 1)}</span>
                  {note && <span className="pill">{note}</span>}
                </div>
                <div className="bundle-size">{plan.label}</div>
                <div className="bundle-caption">{network.label} bundle</div>
                <div className="bundle-bottom">
                  <strong>GH₵{price}</strong>
                  <button className="button button-small" onClick={() => setSelectedPlan(plan)}>Choose <span aria-hidden="true">→</span></button>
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
