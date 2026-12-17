import { useState, useEffect } from "react";
import { adminFetch, adminPatch, adminPost, clearAdminToken } from "../../lib/adminApi.js";
import "./admin-lists.css";

function SupplierSwitches() {
  const [suppliers, setSuppliers] = useState(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    adminFetch("/api/admin/suppliers")
      .then((data) => setSuppliers(data.suppliers))
      .catch((err) => {
        if (err.message === "UNAUTHORIZED") window.location.reload();
        else setMessage(err.message);
      });
  }, []);

  async function toggle(key) {
    setSaving(true);
    setMessage("");
    try {
      const data = await adminPatch("/api/admin/suppliers", { ...suppliers, [key]: !suppliers[key] });
      setSuppliers(data.suppliers);
      setMessage("Saved. It applies from now.");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="al al-form al-card">
      <span className="al-title">Suppliers</span>
      {suppliers && [["datasika", "Data Sika"], ["datamart", "DataMart"]].map(([key, name]) => (
        <div className="al-row" key={key}>
          <label className="al-check">
            <input type="checkbox" checked={suppliers[key]} disabled={saving} onChange={() => toggle(key)} /> {name}
          </label>
          <span className={`al-tag ${suppliers[key] ? "al-good" : ""}`}>{suppliers[key] ? "On" : "Off"}</span>
        </div>
      ))}
      <span className="al-muted">Bundles that only a switched-off supplier sells are hidden from customers.</span>
      {message && <div className="al-muted" role="status">{message}</div>}
    </section>
  );
}

function AdminSettings() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    if (next !== repeat) return setMessage("The two new passwords don't match.");
    setSaving(true);
    try {
      await adminPost("/api/admin/password", { current, next });
      alert("Password changed. Sign in with your new password.");
      clearAdminToken();
      window.location.reload();
    } catch (err) {
      if (err.message === "UNAUTHORIZED") window.location.reload();
      else setMessage(err.message);
      setSaving(false);
    }
  }

  const fields = [
    ["Current password", current, setCurrent, "current-password"],
    ["New password (at least 10 characters)", next, setNext, "new-password"],
    ["Repeat new password", repeat, setRepeat, "new-password"],
  ];

  return (
    <div className="al">
    <SupplierSwitches />
    <form className="al al-form al-card" onSubmit={handleSubmit}>
      <span className="al-title">Change password</span>
      {fields.map(([label, value, setValue, autoComplete]) => (
        <label key={label}>
          {label}
          <input type="password" value={value} autoComplete={autoComplete} required onChange={(e) => setValue(e.target.value)} />
        </label>
      ))}
      <button className="al-btn" type="submit" disabled={saving}>{saving ? "Saving…" : "Change password"}</button>
      {message && <div className="al-note" role="alert">{message}</div>}
    </form>
    </div>
  );
}

export default AdminSettings;
