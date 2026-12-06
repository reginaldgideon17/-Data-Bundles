import BundleCatalog from "../../components/BundleCatalog.jsx";
import { networks } from "../../data/site.js";
import "./airtel-tigo.css";

function AirtelTigoPage() {
  const network = networks.find((item) => item.key === "airtel");
  return <BundleCatalog network={network} pageClass="airtel-tigo-page" />;
}

export default AirtelTigoPage;
