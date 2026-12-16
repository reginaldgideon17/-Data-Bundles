import Brand from "./Brand.jsx";
import { paths } from "../data/site.js";

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div className="footer-about">
          <Brand />
          <p>Home for affordable data bundles in Ghana.</p>
          <a className="footer-whatsapp" href="https://wa.me/+233263870837" target="_blank" rel="noreferrer">
            Chat with our team <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div>
          <h3>Shop</h3>
          <a href={paths.mtn}>MTN bundles</a>
          <a href={paths.telecel}>Telecel bundles</a>
          <a href={paths.airtel}>AirtelTigo bundles</a>
        </div>
        <div>
          <h3>Help</h3>
          <a href={paths.status}>Check order status</a>
          <a href={paths.faq}>FAQ</a>
          <a href={paths.feedback}>Feedback & support</a>
          <a href="https://t.me/jaydatagh" target="_blank" rel="noreferrer">Telegram <span aria-hidden="true">↗</span></a>
        </div>
        <div>
          <h3>Information</h3>
          <a href={paths.about}>About us</a>
          <a href={paths.terms}>Terms of service</a>
          <a href={paths.privacy}>Privacy policy</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Rae's Data Gh — operated by Rea's Tech</span>
        <span>Made for easy connections in Ghana.</span>
      </div>
    </footer>
  );
}

export default Footer;