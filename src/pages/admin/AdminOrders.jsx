import { useState, useEffect, useCallback } from "react";
import { adminFetch, adminPost } from "../../lib/adminApi.js";

function AdminOrders() {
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
      if (err.message === "UNAUTHORIZED") window.location.reload();
      else setError("Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  async function handleRefund(reference) {
    try {
      await adminPost(`/api/admin/orders/${reference}/refund`);
      setOrders((prev) =>
        prev.map((o) => (o.reference === reference ? { ...o, refund_status: "refunded" } : o))
      );
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <>
      <div className="form-stack admin-orders-filter">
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
        <div className="admin-table-wrap">
          <table className="admin-table">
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
                  <td><span className={`status-pill status-${o.status}`}>{o.status}</span></td>
                  <td>
                    {o.refund_status === "needed" ? (
                      <button onClick={() => handleRefund(o.reference)}>Mark refunded</button>
                    ) : (
                      o.refund_status ?? "—"
                    )}
                  </td>
                  <td>{o.last_error ?? "—"}</td>
                  <td>{new Date(o.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default AdminOrders;