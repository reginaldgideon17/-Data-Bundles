import { useState, useEffect, useCallback } from "react";
import { getAdminToken, clearAdminToken, loginAdmin, adminFetch } from '../../lib/adminApi.js';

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

function OrdersTable() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = status ? `?status=${encodeURIComponent(status)}` : "";
      const data = await adminFetch(`/api/admin/orders${query}`);
      setOrders(data.orders);
    } catch (err) {
      if (err.message === "UNAUTHORIZED") {
        window.location.reload(); // drop back to the login screen
      } else {
        setError("Could not load orders.");
      }
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  return (
    <main className="page-main">
      <div className="page-heading">
        <h1>Orders</h1>
        <button onClick={() => { clearAdminToken(); window.location.reload(); }}>Log out</button>
      </div>

      <div className="form-stack" style={{ maxWidth: 240 }}>
        <label>
          Filter by status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="pending_payment">Pending payment</option>
            <option value="paid">Paid</option>
            <option value="delivering">Delivering</option>
            <option value="delivered">Delivered</option>
            <option value="failed">Failed</option>
            <option value="abandoned">Abandoned</option>
          </select>
        </label>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p className="form-notice" role="alert">{error}</p>}

      {!loading && !error && (
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "1rem" }}>
          <thead>
            <tr>
              <th>Reference</th><th>Network</th><th>Bundle</th><th>Amount</th>
              <th>Phone</th><th>Status</th><th>Refund</th><th>Error</th><th>Created</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.reference}>
                <td>{o.reference}</td>
                <td>{o.network}</td>
                <td>{o.bundle_label}</td>
                <td>GH₵{o.amount}</td>
                <td>{o.phone}</td>
                <td>{o.status}</td>
                <td>{o.refund_status ?? "—"}</td>
                <td>{o.last_error ?? "—"}</td>
                <td>{new Date(o.created_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(!!getAdminToken());

  if (!loggedIn) return <AdminLogin onLoggedIn={() => setLoggedIn(true)} />;
  return <OrdersTable />;
}

export default AdminPage;