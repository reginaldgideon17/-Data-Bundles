import { paths } from "../data/site.js";

function NetworkCard({ network }) {
  return (
    <article className={`network-card ${network.color}`}>
      <div className="network-card-top">
        <span className="network-symbol">{network.name === "AirtelTigo" ? "AT" : network.name.slice(0, 1)}</span>
        <span className="pill">{network.label}</span>
      </div>
      <h3>{network.title}</h3>
      <p>{network.description}</p>
      <div className="card-benefits">
        {network.benefits.map((benefit) => <span key={benefit}><i>✓</i>{benefit}</span>)}
      </div>
      <a className="text-link" href={network.path}>View bundles <span aria-hidden="true">↗</span></a>
    </article>
  );
}

export default NetworkCard;
