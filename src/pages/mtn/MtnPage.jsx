import BundleCatalog from "../../components/BundleCatalog.jsx";
import { networks } from "../../data/site.js";
import "./mtn.css";

function MtnPage() {
  const network = networks.find((item) => item.key === "mtn");
  return <BundleCatalog network={network} pageClass="mtn-page" />;
}

export default MtnPage;
