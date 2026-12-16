import pool from "../config/db.js";

export async function insertOrder({ reference, bundleId, network, bundleLabel, bundleSizeGb, amount, phone, name, datasikaProductId }) {
  const { rows } = await pool.query(
    `INSERT INTO orders (reference, bundle_id, network, bundle_label, bundle_size_gb, amount, phone, customer_name, datasika_product_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id, reference, status, created_at`,
    [reference, bundleId, network, bundleLabel, bundleSizeGb ?? null, amount, phone, name, datasikaProductId]
  );
  return rows[0];
}

export async function getOrderByReference(reference) {
  const { rows } = await pool.query(
    `SELECT id, reference, network, bundle_label, bundle_size_gb, amount, phone, status, created_at,
            datasika_product_id, datasika_order_id, datamart_order_id, provider, next_attempt_at, paid_at,
            last_error, refund_status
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

export async function markDelivering(id, { provider, orderId }) {
  const column = provider === "datamart" ? "datamart_order_id" : "datasika_order_id";
  await pool.query(
    `UPDATE orders
     SET status = 'delivering', provider = $2, ${column} = $3,
         last_error = NULL, next_attempt_at = NULL, refund_status = NULL
     WHERE id = $1 AND status = 'paid'`,
    [id, provider, orderId]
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
    `SELECT id, reference, network, bundle_label, bundle_size_gb, amount, phone, status, created_at,
            datasika_product_id, datasika_order_id, datamart_order_id, provider, next_attempt_at, paid_at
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

export async function listRecentOrders({ status, search, limit = 50 } = {}) {
  const conditions = [];
  const values = [];

  if (status) {
    values.push(status);
    conditions.push(`status = $${values.length}`);
  }

  if (search) {
    values.push(`%${search.trim()}%`);
    conditions.push(`(reference ILIKE $${values.length} OR phone ILIKE $${values.length})`);
  }

  values.push(Math.min(Number(limit) || 50, 200));

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const { rows } = await pool.query(
    `SELECT reference, network, bundle_label, amount, phone, status, provider,
            datasika_order_id, datamart_order_id, last_error, refund_status,
            refunded_at, refunded_by, refund_note, created_at, paid_at, delivered_at
     FROM orders
     ${where}
     ORDER BY created_at DESC
     LIMIT $${values.length}`,
    values
  );

  return rows.map((row) => ({ ...row, amount: Number(row.amount) }));
}

export async function getAdminStats() {
  const { rows: [totals] } = await pool.query(`
    select
      count(*) filter (where created_at >= current_date) as today_orders,
      coalesce(sum(paid_amount) filter (where paid_at >= current_date), 0) as today_revenue,
      count(*) filter (where created_at >= date_trunc('week', now())) as week_orders,
      coalesce(sum(paid_amount) filter (where paid_at >= date_trunc('week', now())), 0) as week_revenue,
      count(*) filter (where created_at >= date_trunc('month', now())) as month_orders,
      coalesce(sum(paid_amount) filter (where paid_at >= date_trunc('month', now())), 0) as month_revenue,
      count(*) filter (where status = 'delivered') as total_delivered,
      count(*) filter (where status = 'failed') as total_failed,
      count(*) filter (where refund_status = 'needed') as refunds_needed
    from orders
  `);

  const { rows: dailyRows } = await pool.query(`
    select date_trunc('day', created_at)::date as day,
           count(*) as orders,
           coalesce(sum(paid_amount) filter (where paid_at is not null), 0) as revenue
    from orders
    where created_at >= current_date - interval '13 days'
    group by day
    order by day
  `);

  const byDay = new Map(dailyRows.map((r) => [r.day.toISOString().slice(0, 10), r]));
  const daily = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const row = byDay.get(key);
    daily.push({
      date: key,
      orders: row ? Number(row.orders) : 0,
      revenue: row ? Number(row.revenue) : 0,
    });
  }

  return {
    today: { orders: Number(totals.today_orders), revenue: Number(totals.today_revenue) },
    week: { orders: Number(totals.week_orders), revenue: Number(totals.week_revenue) },
    month: { orders: Number(totals.month_orders), revenue: Number(totals.month_revenue) },
    totalDelivered: Number(totals.total_delivered),
    totalFailed: Number(totals.total_failed),
    refundsNeeded: Number(totals.refunds_needed),
    daily,
  };
}

export async function markOrderRefunded(reference, by, note) {
  const { rows } = await pool.query(
    `UPDATE orders SET refund_status = 'refunded', refunded_at = now(), refunded_by = $2, refund_note = $3
     WHERE reference = $1 AND refund_status = 'needed'
     RETURNING reference, refund_status, refunded_at, refunded_by, refund_note`,
    [reference, by, note]
  );
  return rows[0] ?? null;
}

export async function retryOrder(reference) {
  const { rows } = await pool.query(
    `UPDATE orders
     SET status = 'paid', last_error = NULL, next_attempt_at = NULL
     WHERE reference = $1 AND status = 'failed' AND refund_status IS DISTINCT FROM 'refunded'
     RETURNING id, reference, status`,
    [reference]
  );
  return rows[0] ?? null;
}

// Every order between two dates (inclusive), with no screen limit. Ghana time is UTC.
export async function listOrdersForExport(from, to) {
  const { rows } = await pool.query(
    `SELECT reference, created_at, paid_at, delivered_at, network, bundle_label, phone, customer_name,
            amount, paid_amount, status, provider, datasika_order_id, datamart_order_id, refund_status, refunded_at, refunded_by, refund_note, last_error
     FROM orders
     WHERE ($1::date IS NULL OR created_at >= $1::date)
       AND ($2::date IS NULL OR created_at < $2::date + 1)
     ORDER BY created_at`,
    [from, to]
  );
  return rows;
}
