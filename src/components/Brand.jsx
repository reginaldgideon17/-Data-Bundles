import { BRAND_NAME, paths } from "../data/site.js";

function Brand({ compact = false }) {
  return (
    <a className="brand" href={paths.home} aria-label={`${BRAND_NAME} home`}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 36 36" focusable="false">
          <path d="M7.5 13.5a15.7 15.7 0 0 1 21 0" />
          <path d="M11.5 18a9.7 9.7 0 0 1 13 0" />
          <path d="M15.5 22.5a3.7 3.7 0 0 1 5 0" />
          <circle cx="18" cy="27" r="1.8" />
        </svg>
      </span>
      {!compact && <span>Rae's Data <b>Gh</b></span>}
    </a>
  );
}

export default Brand;
