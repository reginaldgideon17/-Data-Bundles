import pool from "../config/db.js";

const res = await fetch(`${process.env.DATASIKA_BASE_URL}/api-catalog`, {
  headers: { Authorization: `Bearer ${process.env.DATASIKA_API_KEY}` },
});
if (!res.ok) throw new Error(`Catalog request failed: HTTP ${res.status}`);

const body = await res.json();
const items = body.services?.data_bundles?.items ?? [];

const norm = (text) => String(text).toLowerCase().replace(/[^a-z]/g, "");
const gbOf = (label) => (label.endsWith(" GB") ? Number(label.replace(" GB", "")) : null);

const { rows: bundles } = await pool.query("SELECT id, network, size_label, price FROM bundles");

const matchedIds = new Set();
const margins = [];

for (const item of items) {
  const bundle = bundles.find(
    (b) => norm(b.network) === norm(item.network) && gbOf(b.size_label) === Number(item.bundle_gb)
  );

  if (!bundle) {
    console.log("On Data Sika but not on your site:", item.network, item.bundle_gb, "GB");
    continue;
  }

  await pool.query("UPDATE bundles SET datasika_product_id = $1, cost = $2 WHERE id = $3", [
    item.product_id,
    item.price,
    bundle.id,
  ]);

  matchedIds.add(bundle.id);
  margins.push({
    bundle: `${bundle.network} ${bundle.size_label}`,
    you_charge: Number(bundle.price),
    it_costs_you: Number(item.price),
    profit: Number((bundle.price - item.price).toFixed(2)),
  });
}

console.log(`\nMatched ${matchedIds.size} bundles.\n`);
console.table(margins);

console.log("\nOn your site but NOT on Data Sika (can't be sold yet):");
for (const b of bundles) {
  if (!matchedIds.has(b.id)) console.log(" -", b.network, b.size_label);
}

const losing = margins.filter((m) => m.profit <= 0);
if (losing.length) console.log("\nWARNING: no profit or a loss on:", losing.map((m) => m.bundle).join(", "));

await pool.end();