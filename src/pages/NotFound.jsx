import { paths } from "../data/site.js";

function NotFound() {
  return (
    <main className="page-main">
      <div className="page-heading">
        <span className="eyebrow">PAGE NOT FOUND</span>
        <h1>Let's get you connected.</h1>
        <p>That page isn't here, but your next bundle is just a tap away.</p>
        <a className="button button-dark" href={paths.home}>Back to home <span aria-hidden="true">→</span></a>
      </div>
    </main>
  );
}

export default NotFound;
