import pool from '../config/db.js'
import { getSuppliers } from '../services/suppliers.js'

const COLUMNS = `id, network, size_label, price, note`

// Sellable = a switched-on supplier offers it, and the price is above what that supplier charges.
// Data Sika is used first; DataMart when Data Sika is off or doesn't sell the bundle.
async function sellable() {
  const on = await getSuppliers();
  const sika = on.datasika ? "datasika_product_id IS NOT NULL" : "false";
  const mart = on.datamart ? "datamart_cost IS NOT NULL AND size_gb IS NOT NULL" : "false";
  return `active = true
    AND ((${sika}) OR (${mart}))
    AND price > COALESCE(CASE WHEN ${sika} THEN cost ELSE datamart_cost END, 0)`;
}

export async function getActiveBundles() {
  const { rows } = await pool.query(`
    SELECT ${COLUMNS}
    FROM bundles
    WHERE ${await sellable()}
    ORDER BY network, sort_order, price
  `)

  return rows.map((row) => ({ ...row, price: Number(row.price) }))
}
export async function getBundleById(id) {
const { rows } = await pool.query(
  `SELECT id, network, size_label, size_gb, price, datasika_product_id, datamart_cost
   FROM bundles
   WHERE id = $1 AND ${await sellable()}`,
  [id]
);
  if (!rows[0]) return null;
  return { ...rows[0], price: Number(rows[0].price) };
}
export async function getAllBundlesAdmin() {
  const { rows } = await pool.query(
    `SELECT id, network, size_label, size_gb, price, cost, datamart_cost, active, datasika_product_id, sort_order
     FROM bundles
     ORDER BY network, sort_order, price`
  );
  return rows.map((r) => ({
    ...r,
    price: Number(r.price),
    cost: r.cost !== null ? Number(r.cost) : null,
    datamart_cost: r.datamart_cost !== null ? Number(r.datamart_cost) : null,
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

// Saves DataMart's offers. Existing bundles only get datamart_cost updated (your price is kept).
// New ones are added switched OFF so you can set a price first.
export async function saveDataMartOffers(network, offers) {
  await pool.query("UPDATE bundles SET datamart_cost = NULL WHERE network = $1", [network]);
  let added = 0;

  for (const { sizeGb, cost } of offers) {
    const label = `${sizeGb} GB`;
    const { rowCount } = await pool.query(
      `UPDATE bundles SET datamart_cost = $3, size_gb = COALESCE(size_gb, $4), updated_at = now()
       WHERE network = $1 AND (size_label = $2 OR size_gb = $4)`,
      [network, label, cost, sizeGb]
    );
    if (rowCount) continue;

    await pool.query(
      `INSERT INTO bundles (network, size_label, size_gb, price, datamart_cost, active, sort_order)
       VALUES ($1, $2, $3, $4, $4, false, $5)`,
      [network, label, sizeGb, cost, Math.round(sizeGb)]
    );
    added += 1;
  }
  return added;
}