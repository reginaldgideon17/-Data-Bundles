import { useState, useEffect } from "react";
import { adminFetch, adminPatch } from "../../lib/adminApi.js";

function BundleRow({ bundle, onSaved }) {
  const [price, setPrice] = useState(bundle.price);
  const [active, setActive] = useState(bundle.active);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const dirty = Number(price) !== bundle.price || active !== bundle.active;
  const profit = bundle.cost !== null ? (Number(price) - bundle.cost).toFixed(2) : null;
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
      <td>{bundle.cost !== null ? `GH₵${bundle.cost}` : "—"}</td>
      <td>{profit !== null ? `GH₵${profit}` : "—"}</td>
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

  useEffect(() => {
    adminFetch("/api/admin/bundles")
      .then((data) => setBundles(data.bundles))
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
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead>
          <tr>
            <th>Network</th><th>Bundle</th><th>Price</th><th>Cost</th><th>Profit</th><th>Active</th><th></th>
          </tr>
        </thead>
        <tbody>
          {bundles.map((b) => (
            <BundleRow key={b.id} bundle={b} onSaved={handleSaved} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminBundles;