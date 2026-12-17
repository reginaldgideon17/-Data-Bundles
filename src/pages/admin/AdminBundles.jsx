import { useState, useEffect } from "react";
import { adminFetch, adminPatch, adminPost } from "../../lib/adminApi.js";
import "./admin-lists.css";

const NETWORKS = ["All", "MTN", "Telecel", "AirtelTigo"];

function BundleCard({ bundle, suppliers, onSaved }) {
  const [price, setPrice] = useState(bundle.price);
  const [active, setActive] = useState(bundle.active);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const dirty = Number(price) !== bundle.price || active !== bundle.active;
  const hasSika = Boolean(bundle.datasika_product_id);
  const hasMart = bundle.datamart_cost !== null;
  const source = hasSika && hasMart ? "Data Sika + backup" : hasSika ? "Data Sika" : hasMart ? "DataMart" : "No supplier";
  const viaSika = hasSika && suppliers.datasika;
  const viaMart = hasMart && suppliers.datamart;
  // The cost that applies is the supplier that will be used.
  const cost = viaSika || (hasSika && !viaMart) ? bundle.cost : bundle.datamart_cost;
  const profit = cost !== null ? Number(price) - cost : null;

  // What customers see now, based on what is saved.
  const savedCost = cost ?? 0;
  const live = bundle.active && (viaSika || viaMart) && bundle.price > savedCost;
  const state = live ? ["On sale", "al-good"] : bundle.active ? ["Hidden", "al-bad"] : ["Off", ""];

  async function save() {
    setSaving(true);
    setError("");
    try {
      const { bundle: updated } = await adminPatch(`/api/admin/bundles/${bundle.id}`, { price: Number(price), active });
      onSaved(updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className={`al-card${bundle.active ? "" : " is-off"}`}>
      <div className="al-row">
        <span className={`al-tag al-${bundle.network.toLowerCase()}`}>{bundle.network}</span>
        <span className={`al-tag ${state[1]}`}>{state[0]}</span>
      </div>
      <div className="al-row">
        <span className="al-title">{bundle.size_label}</span>
        <span className="al-muted">{source}{!viaSika && !viaMart && (hasSika || hasMart) && " (off)"}</span>
      </div>
      <label className="al-price">
        GH₵
        <input type="number" step="0.01" min="0.01" inputMode="decimal" value={price}
          aria-label={`Price for ${bundle.network} ${bundle.size_label}`} onChange={(e) => setPrice(e.target.value)} />
      </label>
      <dl className="al-facts">
        <div><dt>Data Sika cost</dt><dd>{hasSika && bundle.cost !== null ? `GH₵${bundle.cost.toFixed(2)}` : "—"}</dd></div>
        <div><dt>DataMart cost</dt><dd>{hasMart ? `GH₵${bundle.datamart_cost.toFixed(2)}` : "—"}</dd></div>
        <div><dt>Profit per sale</dt><dd>{profit !== null ? `GH₵${profit.toFixed(2)}` : "—"}</dd></div>
      </dl>
      {active && profit !== null && profit <= 0 && <div className="al-note">Raise the price above cost, or customers won't see this.</div>}
      <div className="al-row">
        <label className="al-check">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} /> Active
        </label>
        <button className="al-btn" disabled={!dirty || saving} onClick={save}>{saving ? "Saving…" : "Save"}</button>
      </div>
      {error && <div className="al-note" role="alert">{error}</div>}
    </article>
  );
}

function AdminBundles() {
  const [bundles, setBundles] = useState([]);
  const [suppliers, setSuppliers] = useState({ datasika: true, datamart: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [importing, setImporting] = useState(false);
  const [notice, setNotice] = useState("");
  const [network, setNetwork] = useState("All");
  const [search, setSearch] = useState("");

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
    adminFetch("/api/admin/suppliers").then((data) => setSuppliers(data.suppliers)).catch(() => {});
    loadBundles()
      .catch((err) => {
        if (err.message === "UNAUTHORIZED") window.location.reload();
        else setError("Could not load bundles.");
      })
      .finally(() => setLoading(false));
  }, []);

  function handleSaved(updated) {
    setBundles((prev) => prev.map((b) => (b.id === updated.id ? { ...b, ...updated, price: Number(updated.price) } : b)));
  }

  if (loading) return <p>Loading…</p>;
  if (error) return <p className="form-notice" role="alert">{error}</p>;

  const count = (name) => (name === "All" ? bundles.length : bundles.filter((b) => b.network === name).length);
  const term = search.replace(/\s/g, "").toLowerCase();
  const shown = bundles.filter(
    (b) => (network === "All" || b.network === network) && b.size_label.replace(/\s/g, "").toLowerCase().includes(term)
  );

  return (
    <div className="al">
      <div className="al-bar">
        {NETWORKS.map((name) => (
          <button key={name} className={`al-chip${network === name ? " is-on" : ""}`} aria-pressed={network === name}
            onClick={() => setNetwork(name)}>
            {name} · {count(name)}
          </button>
        ))}
      </div>
      <div className="al-bar">
        <input className="al-search" type="search" value={search} onChange={(e) => setSearch(e.target.value)}
          placeholder="Find a size, e.g. 5 GB" aria-label="Find a bundle by size" />
        <button className="al-btn al-ghost" disabled={importing} onClick={importDataMart}>
          {importing ? "Importing…" : "Import DataMart offers"}
        </button>
      </div>
      {notice && <div className="al-muted" role="status">{notice}</div>}
      <div className="al-grid">
        {shown.map((b) => <BundleCard key={b.id} bundle={b} suppliers={suppliers} onSaved={handleSaved} />)}
      </div>
      {shown.length === 0 && <p className="al-muted">No bundles match.</p>}
    </div>
  );
}

export default AdminBundles;
