import { BRAND_NAME, infoContent } from "../data/site.js";

function InfoPage({ type }) {
  const content = infoContent[type];

  return (
    <main className="page-main">
      <div className="page-heading">
        <span className="eyebrow">{BRAND_NAME.toUpperCase()}</span>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
      </div>
      <section className="legal-content section-wrap narrow-wrap">
        {content.sections.map(([heading, text]) => (
          <article key={heading}><h2>{heading}</h2><p>{text}</p></article>
        ))}
      </section>
    </main>
  );
}

export default InfoPage;