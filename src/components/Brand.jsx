import { BRAND_NAME, paths } from "../data/site.js";

function Brand({ compact = false }) {
  return (
    <a className="brand" href={paths.home} aria-label={`${BRAND_NAME} home`}>
      <span className="brand-mark">R<span>.</span></span>
      {!compact && <span>Rae's Data <b>Gh</b></span>}
    </a>
  );
}

export default Brand;
