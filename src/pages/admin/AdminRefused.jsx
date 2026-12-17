import { useState, useEffect } from "react";
import { adminFetch, adminPost } from "../../lib/adminApi.js";
import "./admin-lists.css";

const SUPPLIERS = ["Data Sika", "DataMart"];
const day = (value) => new Date(value).toLocaleDateString("en-GB", { dateStyle: "medium" });

function AdminRefused() {
  const [numbers, setNumbers] = useState(null);
  const [supplier, setSupplier] = useState("Data Sika");
  const [message, setMessage] = useState("");

  function fail(err) {
    if (err.message === "UNAUTHORIZED") window.location.reload();
    else setMessage(err.message);
  }

  useEffect(() => {
    adminFetch("/api/admin/refused").then((data) => setNumbers(data.numbers)).catch(fail);
  }, []);

  const shown = (numbers ?? []).filter((n) => n.supplier === supplier);

  async function copyAll() {
    const text = shown.map((n) => n.phone).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setMessage(`Copied ${shown.length} number(s).`);
    } catch {
      window.prompt("Copy these numbers:", shown.map((n) => n.phone).join(", "));
    }
  }

  async function remove(n) {
    if (!window.confirm(`Remove ${n.phone} from the ${n.supplier} list?`)) return;
    try {
      await adminPost("/api/admin/refused/remove", { phone: n.phone, supplier: n.supplier });
      setNumbers((prev) => prev.filter((x) => x.phone !== n.phone || x.supplier !== n.supplier));
    } catch (err) {
      fail(err);
    }
  }

  return (
    <div className="al">
      <div className="al-bar">
        {SUPPLIERS.map((name) => (
          <button key={name} className={`al-chip${supplier === name ? " is-on" : ""}`} aria-pressed={supplier === name}
            onClick={() => { setSupplier(name); setMessage(""); }}>
            {name} · {(numbers ?? []).filter((n) => n.supplier === name).length}
          </button>
        ))}
      </div>
      <div className="al-bar">
        <button className="al-btn" onClick={copyAll} disabled={!shown.length}>Copy all numbers</button>
        {message && <span className="al-muted" role="status">{message}</span>}
      </div>
      {!numbers && !message && <p>Loading…</p>}
      <div className="al-grid">
        {shown.map((n) => (
          <article className="al-card" key={n.phone}>
            <div className="al-row">
              <span className="al-title">{n.phone}</span>
              <span className="al-tag">Tried {n.attempts}×</span>
            </div>
            <span className="al-muted">Last: {day(n.last_seen)} · {n.bundle_label} · First: {day(n.first_seen)}</span>
            <button className="al-btn al-ghost" onClick={() => remove(n)}>Remove</button>
          </article>
        ))}
      </div>
      {numbers && !shown.length && <p className="al-muted">No refused numbers for {supplier}.</p>}
    </div>
  );
}

export default AdminRefused;
