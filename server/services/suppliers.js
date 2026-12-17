import pool from "../config/db.js";

// Which suppliers are switched on in Admin > Settings. Both are on until you change it.
export async function getSuppliers() {
  try {
    const { rows } = await pool.query("SELECT value FROM admin_settings WHERE key = 'suppliers'");
    if (rows[0]) return JSON.parse(rows[0].value);
  } catch (error) {
    if (error.code !== "42P01") throw error; // 42P01 = table not created yet
  }
  return { datasika: true, datamart: true };
}

export async function saveSuppliers({ datasika, datamart }) {
  await pool.query(
    `INSERT INTO admin_settings (key, value) VALUES ('suppliers', $1)
     ON CONFLICT (key) DO UPDATE SET value = $1`,
    [JSON.stringify({ datasika, datamart })]
  );
}
