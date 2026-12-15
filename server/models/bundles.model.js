import pool from '../config/db.js'

const COLUMNS = `id, network, size_label, price, note`

export async function getActiveBundles() {
  const { rows } = await pool.query(`
    SELECT ${COLUMNS}
    FROM bundles
    WHERE active = true AND datasika_product_id IS NOT NULL AND (cost IS NULL OR cost < price)
    ORDER BY network, sort_order, price
  `)

  return rows.map((row) => ({ ...row, price: Number(row.price) }))
}
export async function getBundleById(id) {
const { rows } = await pool.query(
  `SELECT id, network, size_label, size_gb, price, datasika_product_id
   FROM bundles
   WHERE id = $1 AND active = true
     AND datasika_product_id IS NOT NULL AND (cost IS NULL OR cost < price)`,
  [id]
);
  if (!rows[0]) return null;
  return { ...rows[0], price: Number(rows[0].price) };
}
export async function getAllBundlesAdmin() {
  const { rows } = await pool.query(
    `SELECT id, network, size_label, size_gb, price, cost, active, datasika_product_id, sort_order
     FROM bundles
     ORDER BY network, sort_order, price`
  );
  return rows.map((r) => ({
    ...r,
    price: Number(r.price),
    cost: r.cost !== null ? Number(r.cost) : null,
  }));
}

export async function updateBundle(id, { price, active }) {
  const sets = [];
  const values = [];

  if (price !== undefined) {
    values.push(price);
    sets.push(`price = $${values.length}`);
  }
  if (active !== undefined) {
    values.push(active);
    sets.push(`active = $${values.length}`);
  }
  if (sets.length === 0) return null;

  values.push(id);
  const { rows } = await pool.query(
    `UPDATE bundles SET ${sets.join(", ")}, updated_at = now()
     WHERE id = $${values.length}
     RETURNING id, network, size_label, price, active`,
    values
  );
  return rows[0] ?? null;
}