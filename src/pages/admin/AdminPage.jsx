import { useState } from "react";
import { getAdminToken, clearAdminToken, loginAdmin } from "../../lib/adminApi.js";
import AdminDashboard from "./AdminDashboard.jsx";
import AdminOrders from "./AdminOrders.jsx";
import AdminBundles from "./AdminBundles.jsx";
import AdminSettings from "./AdminSettings.jsx";
import AdminRefused from "./AdminRefused.jsx";
import "./admin.css";

function AdminLogin({ onLoggedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await loginAdmin(email, password);
      onLoggedIn();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <div className="admin-login-intro">
          <a className="admin-login-brand" href="/" aria-label="Rae's Data Gh home">
            <span className="admin-brand-mark">R</span>
            <span>Rae's Data Gh<small>STORE ADMINISTRATION</small></span>
          </a>
          <div className="admin-login-copy">
            <span className="admin-login-kicker">YOUR STORE, AT A GLANCE</span>
            <h1>Good to see you again.</h1>
            <p>Sign in to keep orders moving and your bundles up to date.</p>
          </div>
          <div className="admin-login-visual" aria-hidden="true">
            <div className="admin-login-visual-top"><span>Store activity</span><i /></div>
            <div className="admin-login-bars"><i /><i /><i /><i /><i /><i /><i /></div>
            <div className="admin-login-visual-bottom"><span>Orders</span><strong>All in one place</strong></div>
          </div>
          <p className="admin-login-privacy">A secure workspace for your data bundle store.</p>
        </div>

        <div className="admin-login-form-wrap">
          <span className="admin-login-kicker">ADMIN PORTAL</span>
          <h2>Sign in</h2>
          <p className="admin-login-description">Enter your administrator credentials to continue.</p>
          <form onSubmit={handleSubmit} className="form-stack admin-login-form">
            <label>
              Email address
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
            </label>
            <label>
              Password
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
            </label>
            <button className="button admin-login-submit full-width" type="submit">
              Sign in to dashboard <span aria-hidden="true">→</span>
            </button>
          </form>
          {error && <p className="form-notice" role="alert">{error}</p>}
          <p className="admin-login-help">Need access? Contact your store administrator.</p>
        </div>
      </section>
    </main>
  );
}

function AdminShell() {
  const [tab, setTab] = useState("dashboard");

  return (
    <div className="admin-app">
      <header className="admin-topbar">
        <a className="admin-brand" href="/">
          <span className="admin-brand-mark">R</span>
          <span>Rae's Data Gh<small>STORE ADMINISTRATION</small></span>
        </a>
        <div className="admin-top-actions">
          <a className="admin-store-link" href="/">View store <span aria-hidden="true">↗</span></a>
          <span className="admin-user-avatar" aria-label="Administrator">A</span>
          <button className="admin-logout" onClick={() => { clearAdminToken(); window.location.reload(); }}>Log out</button>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <p className="admin-nav-label">WORKSPACE</p>
          <nav className="admin-nav" aria-label="Admin sections">
            <button
              className={tab === "dashboard" ? "admin-nav-item admin-nav-active" : "admin-nav-item"}
              onClick={() => setTab("dashboard")}
            >
              <span aria-hidden="true">◫</span> Overview
            </button>
            <button
              className={tab === "orders" ? "admin-nav-item admin-nav-active" : "admin-nav-item"}
              onClick={() => setTab("orders")}
            >
              <span aria-hidden="true">▤</span> Orders
            </button>
            <button
              className={tab === "bundles" ? "admin-nav-item admin-nav-active" : "admin-nav-item"}
              onClick={() => setTab("bundles")}
            >
              <span aria-hidden="true">▦</span> Bundles
            </button>
            <button
              className={tab === "settings" ? "admin-nav-item admin-nav-active" : "admin-nav-item"}
              onClick={() => setTab("settings")}
            >
              <span aria-hidden="true">⚙</span> Settings
            </button>
            <button
              className={tab === "refused" ? "admin-nav-item admin-nav-active" : "admin-nav-item"}
              onClick={() => setTab("refused")}
            >
              <span aria-hidden="true">✕</span> Refused
            </button>
          </nav>
          <div className="admin-sidebar-bottom">
            <span className="admin-user-avatar">A</span>
            <span>Administrator<small>Store manager</small></span>
          </div>
        </aside>

        <main className="admin-content">
          <div className="admin-page-heading">
            <div>
              <p className="admin-breadcrumb">STORE <span>/</span> {tab.toUpperCase()}</p>
              <h1>{tab === "dashboard" ? "Overview" : tab === "orders" ? "Orders" : tab === "settings" ? "Settings" : tab === "refused" ? "Refused numbers" : "Bundles"}</h1>
              <p>{tab === "dashboard" ? "Here’s what’s happening with your store." : tab === "orders" ? "Review and keep track of customer orders." : tab === "settings" ? "Keep your admin account secure." : tab === "refused" ? "Numbers a supplier would not serve." : "Manage your available data bundles and pricing."}</p>
            </div>
            <span className="admin-live-status"><i /> Store dashboard</span>
          </div>
          {tab === "dashboard" ? <AdminDashboard /> : tab === "orders" ? <AdminOrders /> : tab === "settings" ? <AdminSettings /> : tab === "refused" ? <AdminRefused /> : <AdminBundles />}
          <footer className="admin-footer">Rae's Data Gh <span>·</span> Admin workspace</footer>
        </main>
      </div>
    </div>
  );
}

function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(!!getAdminToken());
  if (!loggedIn) return <AdminLogin onLoggedIn={() => setLoggedIn(true)} />;
  return <AdminShell />;
}

export default AdminPage;