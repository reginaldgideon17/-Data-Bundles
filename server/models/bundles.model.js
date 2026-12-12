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
  `SELECT id, network, size_label, price, datasika_product_id
   FROM bundles
   WHERE id = $1 AND active = true
     AND datasika_product_id IS NOT NULL AND (cost IS NULL OR cost < price)`,
  [id]
);
  if (!rows[0]) return null;
  return { ...rows[0], price: Number(rows[0].price) };
}