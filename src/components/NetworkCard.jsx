function NetworkCard({ network }) {
  // Use "AT" for AirtelTigo; other networks use their first letter.
  const networkSymbol = network.name === "AirtelTigo" ? "AT" : network.name[0];

  return (
    <article className={`network-card ${network.color}`}>
      <div className="network-card-top">
        <span className="network-symbol">{networkSymbol}</span>
        <span className="pill">{network.label}</span>
      </div>
      <h3>{network.title}</h3>
      <p>{network.description}</p>
      <div className="card-benefits">
        {/* Show each benefit configured for this network. */}
        {network.benefits.map((benefit) => (
          <span key={benefit}><i>✓</i>{benefit}</span>
        ))}
      </div>
      {/* The network data provides the matching bundle page URL. */}
      <a className="text-link" href={network.path}>View bundles <span aria-hidden="true">↗</span></a>
    </article>
  );
}

export default NetworkCard;
