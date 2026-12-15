import { useState,useEffect } from "react";
import CheckoutModal from "./CheckoutModal.jsx";
import { BRAND_NAME, paths } from "../data/site.js";

const API = import.meta.env.VITE_API_URL || "http://localhost:4000";





function BundleCatalog({ network, pageClass }) {
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [bundles, setBundles] = useState([])
  const url = `${API}/api/bundles`
  useEffect(()=>{
    fetch(`${url}`)
    .then(res => res.json())
    .then(data =>{
      //keep only data bundles for this network
      const filtered = data.bundles.filter(b=>b.network === network.name)
      setBundles(filtered)
    })
    .catch(err=> console.error("Faied to load bundles:",err))

  },[network.name])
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
          <span className="catalog-count">{bundles.length} plans <span>·</span> {network.label}</span>
        </div>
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
