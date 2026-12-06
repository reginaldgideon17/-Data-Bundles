import { BRAND_NAME, legalContent } from "../data/site.js";

function LegalPage({ type }) {
  const content = legalContent[type];

  return (
    <main className="page-main">
      <div className="page-heading">
        <span className="eyebrow">{BRAND_NAME.toUpperCase()}</span>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
      </div>
      <section className="legal-content section-wrap narrow-wrap">
        {content.sections.map(([title, text]) => (
          <article key={title}><h2>{title}</h2><p>{text}</p></article>
        ))}
      </section>
    </main>
  );
}

export default LegalPage;
