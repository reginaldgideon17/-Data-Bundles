import { useState } from "react";
import { getAdminToken, clearAdminToken, loginAdmin } from "../../lib/adminApi.js";
import AdminDashboard from "./AdminDashboard.jsx";
import AdminOrders from "./AdminOrders.jsx";
import AdminBundles from "./AdminBundles.jsx";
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
    <main className="page-main">
      <div className="page-heading"><h1>Admin</h1></div>
      <section className="form-panel section-wrap narrow-wrap">
        <form onSubmit={handleSubmit} className="form-stack">
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" />
          </label>
          <label>
            Password
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </label>
          <button className="button button-yellow full-width" type="submit">Log in</button>
        </form>
        {error && <p className="form-notice" role="alert">{error}</p>}
      </section>
    </main>
  );
}

function AdminShell() {
  const [tab, setTab] = useState("dashboard");

  return (
    <main className="page-main">
      <div className="admin-toolbar">
        <nav className="admin-nav">
          <button
            className={tab === "dashboard" ? "admin-nav-active" : ""}
            onClick={() => setTab("dashboard")}
          >
            Dashboard
          </button>
          <button
            className={tab === "orders" ? "admin-nav-active" : ""}
            onClick={() => setTab("orders")}
          >
            Orders
          </button>
          <button
  className={tab === "bundles" ? "admin-nav-active" : ""}
  onClick={() => setTab("bundles")}
>
  Bundles
</button>
        </nav>
        <button onClick={() => { clearAdminToken(); window.location.reload(); }}>Log out</button>
      </div>

  {tab === "dashboard" ? <AdminDashboard /> : tab === "orders" ? <AdminOrders /> : <AdminBundles />}
    </main>
  );
}

function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(!!getAdminToken());
  if (!loggedIn) return <AdminLogin onLoggedIn={() => setLoggedIn(true)} />;
  return <AdminShell />;
}

export default AdminPage;