import NetworkCard from "../../components/NetworkCard.jsx";
import { networks, paths } from "../../data/site.js";
import "./home.css";

function HomePage() {
  return (
    <main className="home-page">
      <section className="hero">
        <div className="hero-copy">
          <div className="open-status"><span className="status-dot" /> Open daily <span className="status-separator">·</span> 8:00 AM – 10:00 PM</div>
          <h1>Data made simple.<br /><span>Life stays connected.</span></h1>
          <p className="hero-description">Find your network, pick a bundle, and get back to what matters. Straightforward prices, secure checkout, quick delivery.</p>
          <div className="hero-actions">
            <a className="button button-dark" href="#networks">Explore bundles <span aria-hidden="true">↓</span></a>
            <a className="quiet-link" href={paths.status}>Track an order <span aria-hidden="true">↗</span></a>
          </div>
          <div className="hero-facts">
            <div><strong>3</strong><span>networks</span></div>
            <div><strong>5–30<span className="fact-unit">m</span></strong><span>typical delivery</span></div>
            <div><strong>7</strong><span>days a week</span></div>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="bundle-showcase-card">
            <div className="showcase-topline">
              <span className="showcase-mark">R</span>
              <span>RAE'S DATA GH</span>
              <i>READY TO CONNECT</i>
            </div>
            <div className="showcase-copy">
              <span>GOOD DATA. GOOD DAYS.</span>
              <strong>Find your<br />next bundle.</strong>
            </div>
            <div className="showcase-networks">
              <span className="showcase-network showcase-mtn">MTN</span>
              <span className="showcase-network showcase-telecel">Telecel</span>
              <span className="showcase-network showcase-tigo">AT</span>
            </div>
            <div className="showcase-bottom">
              <span>3 networks</span>
              <span>Fast, secure checkout <b>↗</b></span>
            </div>
          </div>
        </div>
      </section>

      <section className="networks-section section-wrap" id="networks">
        <div className="section-heading">
          <div className="storefront-heading">
            <span className="storefront-heading-icon" aria-hidden="true">⌁</span>
            <div><h2>Data bundles</h2><p>Tap a network to choose a bundle</p></div>
          </div>
          <p>Clear prices, secure checkout, and delivery to your phone.</p>
        </div>
        <div className="network-grid">
          {networks.map((network) => <NetworkCard key={network.key} network={network} />)}
        </div>
      </section>

      <section className="steps-section">
        <div className="section-wrap">
          <div className="section-heading">
            <div><span className="eyebrow">NO GUESSWORK</span><h2>Three steps. That's it.</h2></div>
            <p>From choosing your data to getting it delivered.</p>
          </div>
          <div className="steps-grid">
            {[
              ["01", "Choose a bundle", "Pick your network and the data size that fits your day."],
              ["02", "Enter your number", "Double-check the Ghana number receiving the data."],
              ["03", "Pay securely", "Complete checkout and we'll take care of delivery."],
            ].map(([number, title, text]) => (
              <article key={number} className="step-card">
                <span>{number}</span><h3>{title}</h3><p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="promise-section section-wrap">
        <div className="promise-intro"><span className="eyebrow">THE RAE'S DATA DIFFERENCE</span><h2>Less hassle.<br />More signal.</h2></div>
        <div className="promise-list">
          <article><span className="promise-icon">↗</span><div><h3>Made for speed</h3><p>A focused checkout and a team that processes orders every day.</p></div></article>
          <article><span className="promise-icon">✓</span><div><h3>Secure by design</h3><p>Protected checkout from start to finish.</p></div></article>
          <article><span className="promise-icon">•••</span><div><h3>Real support</h3><p>Reach a real person on WhatsApp when you need a hand.</p></div></article>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
