import pool from "../config/db.js";

export async function insertOrder({ reference, bundleId, network, bundleLabel, amount, phone, name, datasikaProductId }) {
  const { rows } = await pool.query(
    `INSERT INTO orders (reference, bundle_id, network, bundle_label, amount, phone, customer_name, datasika_product_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, reference, status, created_at`,
    [reference, bundleId, network, bundleLabel, amount, phone, name, datasikaProductId]
  );
  return rows[0];
}

export async function getOrderByReference(reference) {
  const { rows } = await pool.query(
    `SELECT id, reference, network, bundle_label, amount, phone, status, created_at,
            datasika_product_id, datasika_order_id, next_attempt_at, paid_at
     FROM orders WHERE reference = $1`,
    [reference]
  );
  if (!rows[0]) return null;
  return { ...rows[0], amount: Number(rows[0].amount) };
}

export async function markPaid(id, paidAmount) {
  const { rows } = await pool.query(
    `UPDATE orders
     SET status = 'paid', paid_at = now(), paid_amount = $2
     WHERE id = $1 AND status = 'pending_payment'
     RETURNING id, status`,
    [id, paidAmount]
  );
  return rows[0] ?? null;
}

export async function markDelivering(id, datasikaOrderId) {
  await pool.query(
    `UPDATE orders
     SET status = 'delivering', datasika_order_id = $2, last_error = NULL, next_attempt_at = NULL
     WHERE id = $1 AND status = 'paid'`,
    [id, datasikaOrderId]
  );
}

export async function markDelivered(id) {
  await pool.query(
    `UPDATE orders SET status = 'delivered', delivered_at = now(), last_error = NULL
     WHERE id = $1 AND status IN ('paid', 'delivering')`,
    [id]
  );
}

export async function markFailed(id, reason) {
  await pool.query(
    `UPDATE orders
     SET status = 'failed',
         last_error = $2,
         refund_status = CASE WHEN paid_at IS NOT NULL THEN 'needed' ELSE refund_status END
     WHERE id = $1 AND status IN ('paid', 'delivering')`,
    [id, reason]
  );
}

export async function recordError(id, message, retryInMinutes = 0) {
  await pool.query(
    `UPDATE orders
     SET last_error = $2,
         next_attempt_at = CASE
           WHEN $3::int > 0 THEN now() + make_interval(mins => $3::int)
           ELSE NULL
         END
     WHERE id = $1`,
    [id, message, retryInMinutes]
  );
}

export async function listOpenOrders() {
  const { rows } = await pool.query(
    `SELECT id, reference, network, bundle_label, amount, phone, status, created_at,
            datasika_product_id, datasika_order_id, next_attempt_at, paid_at
     FROM orders
     WHERE status IN ('paid', 'delivering')
        OR (status = 'pending_payment'
            AND created_at < now() - interval '2 minutes'
            AND created_at > now() - interval '1 hour')
     ORDER BY created_at
     LIMIT 50`
  );
  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

export async function abandonOldOrders() {
  const { rowCount } = await pool.query(
    `UPDATE orders SET status = 'abandoned'
     WHERE status = 'pending_payment' AND created_at < now() - interval '24 hours'`
  );
  return rowCount;
}
export async function listRecentOrders({ status, limit = 50 } = {}) {
  const conditions = [];
  const values = [];

  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  values.push(Math.min(Number(limit) || 50, 200)); // never return more than 200

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const { rows } = await pool.query(
    `SELECT reference, network, bundle_label, amount, phone, status,
            datasika_order_id, last_error, refund_status,
            created_at, paid_at, delivered_at
     FROM orders
     ${where}
     ORDER BY created_at DESC
     LIMIT $${values.length}`,
    values
  );

  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}