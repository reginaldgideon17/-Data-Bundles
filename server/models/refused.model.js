import pool from "../config/db.js";

// Saving must never break a checkout or a delivery, so errors are only logged.
export async function saveRefusedNumber(phone, supplier, bundle) {
  try {
    await pool.query(
      `INSERT INTO refused_numbers (phone, supplier, bundle_label) VALUES ($1, $2, $3)
       ON CONFLICT (phone, supplier) DO UPDATE
       SET bundle_label = $3, attempts = refused_numbers.attempts + 1, last_seen = now()`,
      [phone, supplier, bundle ?? null]
    );
  } catch (error) {
    console.error("could not save refused number:", error.message);
  }
}

export async function listRefusedNumbers() {
  const { rows } = await pool.query(
    "SELECT phone, supplier, bundle_label, attempts, first_seen, last_seen FROM refused_numbers ORDER BY last_seen DESC"
  );
  return rows;
}

export async function removeRefusedNumber(phone, supplier) {
  await pool.query("DELETE FROM refused_numbers WHERE phone = $1 AND supplier = $2", [phone, supplier]);
}
