import { BRAND_NAME, SUPPORT_EMAIL } from "../data/site.js";

function FloatingHelp() {
  return (
    <a
      className="floating-help"
      href={`https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SUPPORT_EMAIL)}`}
      target="_blank"
      rel="noreferrer"
      aria-label={`Email ${BRAND_NAME} at ${SUPPORT_EMAIL}`}
    >
      <span aria-hidden="true">✉</span><span>Email us</span>
    </a>
  );
}

export default FloatingHelp;
