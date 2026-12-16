const API = import.meta.env.VITE_API_URL || "http://localhost:4000";

export function getAdminToken() {
  return sessionStorage.getItem("admin_token") || "";
}

function setAdminToken(token) {
  sessionStorage.setItem("admin_token", token);
}

export function clearAdminToken() {
  sessionStorage.removeItem("admin_token");
}

export async function loginAdmin(email, password) {
  const res = await fetch(`${API}/api/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message || "Login failed");
  setAdminToken(body.token);
}

export async function adminFetch(path) {
  const token = getAdminToken();
  const res = await fetch(`${API}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (res.status === 401) {
    clearAdminToken();
    throw new Error("UNAUTHORIZED");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.message || "Request failed");
  return body;
}

export async function adminPatch(path, body) {
  const token = getAdminToken();
  const res = await fetch(`${API}${path}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (res.status === 401) {
    clearAdminToken();
    throw new Error("UNAUTHORIZED");
  }
  const resBody = await res.json().catch(() => null);
  if (!res.ok) throw new Error(resBody?.message || "Request failed");
  return resBody;
}

export async function adminPost(path, body = {}) {
  const token = getAdminToken();
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (res.status === 401) {
    clearAdminToken();
    throw new Error("UNAUTHORIZED");
  }
  const resBody = await res.json().catch(() => null);
  if (!res.ok) throw new Error(resBody?.message || "Request failed");
  return resBody;
}

export async function adminDownload(path, filename) {
  const res = await fetch(`${API}${path}`, { headers: { Authorization: `Bearer ${getAdminToken()}` } });
  if (res.status === 401) {
    clearAdminToken();
    throw new Error("UNAUTHORIZED");
  }
  if (!res.ok) throw new Error("Could not download the file.");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(await res.blob());
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
