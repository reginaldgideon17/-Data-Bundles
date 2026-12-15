import { useState, useEffect, useCallback } from "react";
import { adminFetch, adminPost } from "../../lib/adminApi.js";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyRef, setBusyRef] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (status) params.set("status", status);
      if (search.trim()) params.set("search", search.trim());
      const query = params.toString() ? `?${params.toString()}` : "";
      const data = await adminFetch(`/api/admin/orders${query}`);
      setOrders(data.orders);
    } catch (err) {
      if (err.message === "UNAUTHORIZED") window.location.reload();
      else setError("Could not load orders.");
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  // Debounce the search box so we don't fire a request on every keystroke
  useEffect(() => {
    const id = setTimeout(load, 350);
    return () => clearTimeout(id);
  }, [load]);

  async function handleRefund(reference) {
    setBusyRef(reference);
    try {
      await adminPost(`/api/admin/orders/${reference}/refund`);
      setOrders((prev) =>
        prev.map((o) => (o.reference === reference ? { ...o, refund_status: "refunded" } : o))
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyRef(null);
    }
  }

  async function handleRetry(reference) {
    setBusyRef(reference);
    try {
      const { order: updated } = await adminPost(`/api/admin/orders/${reference}/retry`);
      setOrders((prev) =>
        prev.map((o) =>
          o.reference === reference
            ? { ...o, status: updated.status, last_error: updated.last_error, refund_status: updated.refund_status }
            : o
        )
      );
      if (updated.status === "failed") {
        alert(`Retry didn't go through: ${updated.last_error ?? "unknown error"}`);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyRef(null);
    }
  }

  return (
    <>
      <div className="admin-orders-filter admin-orders-filter-row">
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
        <label>
          Search by reference or phone
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="RD-8CR7JML4 or 0544..."
          />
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
                <th>Phone</th><th>Status</th><th>Provider</th><th>Refund</th><th>Error</th><th>Created</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const isBusy = busyRef === o.reference;
                return (
                  <tr key={o.reference}>
                    <td>{o.reference}</td>
                    <td>{o.network}</td>
                    <td>{o.bundle_label}</td>
                    <td>GH₵{o.amount}</td>
                    <td>{o.phone}</td>
                    <td><span className={`status-pill status-${o.status}`}>{o.status}</span></td>
                    <td>{o.provider === "datamart" ? "DataMart" : "Data Sika"}</td>
                    <td>
                      {o.status === "failed" && o.refund_status !== "refunded" ? (
                        <div className="admin-order-actions">
                          <button disabled={isBusy} onClick={() => handleRetry(o.reference)}>
                            {isBusy ? "Working…" : "Retry delivery"}
                          </button>
                          {o.refund_status === "needed" && (
                            <button disabled={isBusy} onClick={() => handleRefund(o.reference)}>
                              {isBusy ? "Working…" : "Mark refunded"}
                            </button>
                          )}
                        </div>
                      ) : (
                        o.refund_status ?? "—"
                      )}
                    </td>
                    <td>{o.last_error ?? "—"}</td>
                    <td>{new Date(o.created_at).toLocaleString()}</td>
                  </tr>
                );
              })}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={10} style={{ textAlign: "center", padding: "1.5rem" }}>
                    No orders match.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

export default AdminOrders;