import pool from '../config/db.js'

const COLUMNS = `id, network, size_label, price, note`

export async function getActiveBundles() {
  const { rows } = await pool.query(`
    SELECT ${COLUMNS}
    FROM bundles
    WHERE active = true
    ORDER BY network, sort_order, price
  `)

  return rows.map((row) => ({ ...row, price: Number(row.price) }))
}