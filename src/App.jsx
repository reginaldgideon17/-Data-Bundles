import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import FloatingHelp from "./components/FloatingHelp.jsx";
import HomePage from "./pages/home/HomePage.jsx";
import LegalPage from "./pages/LegalPage.jsx";
import InfoPage from "./pages/InfoPage.jsx";
import MtnPage from "./pages/mtn/MtnPage.jsx";
import TelecelPage from "./pages/telecel/TelecelPage.jsx";
import AirtelTigoPage from "./pages/airtel-tigo/AirtelTigoPage.jsx";
import NotFound from "./pages/NotFound.jsx";
import StatusPage from "./pages/StatusPage.jsx";
import AdminPage from "./pages/admin/AdminPage.jsx";


import { paths } from "./data/site.js";

function App() {
  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
  if (currentPath === "/admin") return <AdminPage />;

  let page;

  if (currentPath === paths.home) page = <HomePage />;
  else if (currentPath === paths.mtn) page = <MtnPage />;
  else if (currentPath === paths.telecel) page = <TelecelPage />;
  else if (currentPath === paths.airtel) page = <AirtelTigoPage />;
  else if (currentPath === paths.status) page = <StatusPage />;
  else if (currentPath === paths.terms) page = <LegalPage type="terms" />;
  else if (currentPath === paths.privacy) page = <LegalPage type="privacy" />;
  else if (currentPath === paths.about) page = <InfoPage type="about" />;
  else if (currentPath === paths.faq) page = <InfoPage type="faq" />;
  else if (currentPath === paths.feedback) page = <InfoPage type="feedback" />;
  else page = <NotFound />;

  return (
    <>
      <Header />
      {page}
      <Footer />
      <FloatingHelp />
    </>
  );
}

export default App;