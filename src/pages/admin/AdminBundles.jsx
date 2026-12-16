import { useState, useEffect } from "react";
import { adminFetch, adminPatch, adminPost } from "../../lib/adminApi.js";

function BundleRow({ bundle, onSaved }) {
  const [price, setPrice] = useState(bundle.price);
  const [active, setActive] = useState(bundle.active);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const dirty = Number(price) !== bundle.price || active !== bundle.active;
  const hasSika = Boolean(bundle.datasika_product_id);
  const hasMart = bundle.datamart_cost !== null;
  const source = hasSika && hasMart ? "Data Sika (DataMart backup)" : hasSika ? "Data Sika" : hasMart ? "DataMart" : "None";
  const cost = hasSika ? bundle.cost : bundle.datamart_cost;
  const profit = cost !== null ? (Number(price) - cost).toFixed(2) : null;
  const networkName = String(bundle.network);
  const networkKey = networkName.toLowerCase();
  const networkTone = networkKey.includes("mtn")
    ? "mtn"
    : networkKey.includes("telecel")
      ? "telecel"
      : networkKey.includes("tigo")
        ? "tigo"
        : "";

  async function save() {
    setSaving(true);
    setError("");
    try {
      const { bundle: updated } = await adminPatch(`/api/admin/bundles/${bundle.id}`, {
        price: Number(price),
        active,
      });
      onSaved(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr>
      <td>
        <span className={`admin-network-badge${networkTone ? ` admin-network-${networkTone}` : ""}`}>
          {networkName}
        </span>
      </td>
      <td>{bundle.size_label}</td>
      <td>
        <input
          type="number"
          step="0.01"
          min="0.01"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          style={{ width: "5rem" }}
        />
      </td>
      <td>{source}</td>
      <td>{hasSika && bundle.cost !== null ? `GH₵${bundle.cost}` : "—"}</td>
      <td>{hasMart ? `GH₵${bundle.datamart_cost}` : "—"}</td>
      <td>
        {profit !== null ? `GH₵${profit}` : "—"}
        {active && profit !== null && Number(profit) <= 0 && <div>Hidden: raise price</div>}
      </td>
      <td>
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
      </td>
      <td>
        <button disabled={!dirty || saving} onClick={save}>
          {saving ? "Saving…" : "Save"}
        </button>
        {error && <span className="form-notice" style={{ marginLeft: "0.5rem" }}>{error}</span>}
      </td>
    </tr>
  );
}

function AdminBundles() {
  const [bundles, setBundles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState("");

  function loadBundles() {
    return adminFetch("/api/admin/bundles").then((data) => setBundles(data.bundles));
  }

  async function importDataMart() {
    setImporting(true);
    setNotice("");
    try {
      const { summary } = await adminPost("/api/admin/datamart-import");
      await loadBundles();
      setNotice(summary);
    } catch (err) {
      setNotice(err.message);
    } finally {
      setImporting(false);
    }
  }

  useEffect(() => {
    loadBundles()
      .catch((err) => {
        if (err.message === "UNAUTHORIZED") window.location.reload();
        else setError("Could not load bundles.");
      })
      .finally(() => setLoading(false));
  }, []);

  function handleSaved(updated) {
    setBundles((prev) =>
      prev.map((b) => (b.id === updated.id ? { ...b, ...updated, price: Number(updated.price) } : b))
    );
  }

  if (loading) return <p>Loading…</p>;
  if (error) return <p className="form-notice" role="alert">{error}</p>;

  return (
    <>
    <p>
      <button disabled={importing} onClick={importDataMart}>
        {importing ? "Importing…" : "Import DataMart offers"}
      </button>{" "}
      {notice && <span role="status">{notice}</span>}
    </p>
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Network</th><th>Bundle</th><th>Price</th><th>Source</th><th>Data Sika cost</th><th>DataMart cost</th><th>Profit</th><th>Active</th><th></th>
          </tr>
        </thead>
        <tbody>
          {bundles.map((b) => (
            <BundleRow key={b.id} bundle={b} onSaved={handleSaved} />
          ))}
        </tbody>
      </table>
    </div>
    </>
  );
}

export default AdminBundles;