import pool from "../config/db.js";

// A password changed in Admin is stored in the database. Until then, the one in Render's settings is used.
// Forgot it? Delete the row in Supabase (delete from admin_settings where key = 'password_hash';) and the Render password works again.
export async function getPasswordHash() {
  try {
    const { rows } = await pool.query("SELECT value FROM admin_settings WHERE key = 'password_hash'");
    if (rows[0]) return rows[0].value;
  } catch (error) {
    if (error.code !== "42P01") throw error; // 42P01 = table not created yet
  }
  return process.env.ADMIN_PASSWORD_HASH ?? "";
}

export async function savePasswordHash(hash) {
  await pool.query(
    `INSERT INTO admin_settings (key, value) VALUES ('password_hash', $1)
     ON CONFLICT (key) DO UPDATE SET value = $1`,
    [hash]
  );
}
