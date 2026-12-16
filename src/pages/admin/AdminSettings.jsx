import { useState } from "react";
import { adminPost, clearAdminToken } from "../../lib/adminApi.js";
import "./admin-lists.css";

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
  );
}

export default AdminSettings;
