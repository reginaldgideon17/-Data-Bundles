import BundleCatalog from "../../components/BundleCatalog.jsx";
import { networks } from "../../data/site.js";
import "./telecel.css";

function TelecelPage() {
  const network = networks.find((item) => item.key === "telecel");
  return <BundleCatalog network={network} pageClass="telecel-page" />;
}

export default TelecelPage;
