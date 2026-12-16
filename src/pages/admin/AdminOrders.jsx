import { useState, useEffect, useCallback } from "react";
import { adminFetch, adminPost, adminDownload } from "../../lib/adminApi.js";
import "./admin-lists.css";

const STATUSES = [
  ["", "All"], ["delivering", "Delivering"], ["delivered", "Delivered"], ["failed", "Failed"],
  ["paid", "Paid"], ["pending_payment", "Awaiting payment"], ["abandoned", "Abandoned"],
];
const TONE = { delivered: "al-good", delivering: "al-wait", paid: "al-wait", failed: "al-bad" };

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyRef, setBusyRef] = useState(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  async function handleExport() {
    try {
      const params = new URLSearchParams();
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      await adminDownload(`/api/admin/orders-export?${params}`, `orders-${from || "start"}-to-${to || "today"}.csv`);
    } catch (err) {
      if (err.message === "UNAUTHORIZED") window.location.reload();
      else alert(err.message);
    }
  }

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
    // Cancel closes without marking anything.
    const note = window.prompt(`Mark ${reference} as refunded? Add a note (how you paid them back):`, "");
    if (note === null) return;
    setBusyRef(reference);
    try {
      const { order: saved } = await adminPost(`/api/admin/orders/${reference}/refund`, { note });
      setOrders((prev) => prev.map((o) => (o.reference === reference ? { ...o, ...saved } : o)));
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
    <div className="al">
      <div className="al-bar">
        {STATUSES.map(([value, label]) => (
          <button key={value} className={`al-chip${status === value ? " is-on" : ""}`} aria-pressed={status === value}
            onClick={() => setStatus(value)}>
            {label}
          </button>
        ))}
      </div>
      <div className="al-bar">
        <input className="al-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Search reference or phone number" aria-label="Search by reference or phone" />
        <button className="al-btn al-ghost" onClick={load} disabled={loading}>Refresh</button>
      </div>

      <div className="al-bar">
        <label className="al-date">From <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label>
        <label className="al-date">To <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label>
        <button className="al-btn al-ghost" onClick={handleExport}>Download CSV</button>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p className="form-notice" role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <div className="al-grid">
            {orders.map((o) => {
              const isBusy = busyRef === o.reference;
              const needsRefund = o.refund_status === "needed";
              // Only name a supplier once one has actually accepted the order.
              const sentBy = o.provider === "datamart" && o.datamart_order_id
                ? "DataMart"
                : o.datasika_order_id ? "Data Sika" : "Not sent yet";
              return (
                <article key={o.reference} className={`al-card${needsRefund ? " is-alert" : ""}`}>
                  <div className="al-row">
                    <span className={`al-tag al-${o.network.toLowerCase()}`}>{o.network}</span>
                    <span className={`al-tag ${TONE[o.status] ?? ""}`}>
                      {STATUSES.find(([value]) => value === o.status)?.[1] ?? o.status}
                    </span>
                  </div>
                  <div className="al-row">
                    <span className="al-title">{o.bundle_label}</span>
                    <span className="al-title">GH₵{o.amount.toFixed(2)}</span>
                  </div>
                  <dl className="al-facts">
                    <div><dt>Phone</dt><dd>{o.phone}</dd></div>
                    <div><dt>Supplier</dt><dd>{sentBy}</dd></div>
                    <div><dt>Reference</dt><dd>{o.reference}</dd></div>
                    <div><dt>Ordered</dt><dd>{new Date(o.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</dd></div>
                  </dl>
                  {o.last_error && <div className="al-note">{o.last_error.replaceAll("_", " ")}</div>}
                  {o.refund_status === "refunded" && (
                    <span className="al-muted">
                      Refunded{o.refunded_at && ` ${new Date(o.refunded_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}`}
                      {o.refunded_by && ` by ${o.refunded_by}`}
                      {o.refund_note && ` · ${o.refund_note}`}
                    </span>
                  )}
                  {o.status === "failed" && o.refund_status !== "refunded" && (
                    <div className="al-bar">
                      <button className="al-btn" disabled={isBusy} onClick={() => handleRetry(o.reference)}>
                        {isBusy ? "Working…" : "Retry delivery"}
                      </button>
                      {needsRefund && (
                        <button className="al-btn al-ghost" disabled={isBusy} onClick={() => handleRefund(o.reference)}>
                          Mark refunded
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
          {orders.length === 0 && <p className="al-muted">No orders match.</p>}
        </>
      )}
    </div>
  );
}

export default AdminOrders;
