import { BRAND_NAME } from "../data/site.js";

function FloatingHelp() {
  return (
    <a
      className="floating-help"
      href="https://wa.me/+233263870837"
      target="_blank"
      rel="noreferrer"
      aria-label={`Chat with ${BRAND_NAME} on WhatsApp`}
    >
      <span>✆</span><span className="help-label">Need help?</span>
    </a>
  );
}

export default FloatingHelp;
