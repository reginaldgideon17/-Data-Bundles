import { useMemo, useState } from "react";
import { BRAND_NAME, networks, paths } from "../../data/site.js";
import "./admin.css";

const initialOrders = [
  { id: "RD-1042", phone: "024 ••• 1042", network: "MTN", bundle: "5 GB", total: 26, status: "Pending", time: "10:42 AM" },
  { id: "RD-1041", phone: "020 ••• 1041", network: "Telecel", bundle: "10 GB", total: 45, status: "Processing", time: "10:21 AM" },
  { id: "RD-1040", phone: "055 ••• 1040", network: "AirtelTigo", bundle: "20 GB", total: 85, status: "Delivered", time: "9:56 AM" },
  { id: "RD-1039", phone: "024 ••• 1039", network: "MTN", bundle: "2 GB", total: 12, status: "Delivered", time: "9:12 AM" },
  { id: "RD-1038", phone: "027 ••• 1038", network: "AirtelTigo", bundle: "6 GB", total: 25, status: "Failed", time: "8:40 AM" },
  { id: "RD-1037", phone: "050 ••• 1037", network: "MTN", bundle: "1 GB", total: 6, status: "Delivered", time: "8:05 AM" },
];

const initialBundles = networks.flatMap((network) =>
  network.plans.map(([size, price, note]) => ({
    id: `${network.key}-${size}`,
    network: network.name,
    networkKey: network.key,
    size: typeof size === "number" ? `${size} GB` : size,
    price,
    note,
    active: true,
  })),
);

const statuses = ["Pending", "Processing", "Delivered", "Failed"];
const filters = ["All", ...statuses];
const weeklySales = [
  ["Mon", 35],
  ["Tue", 54],
  ["Wed", 42],
  ["Thu", 77],
  ["Fri", 60],
  ["Sat", 92],
  ["Sun", 68],
];

function formatCurrency(value) {
  return `GH₵${Number(value).toFixed(2)}`;
}

function AdminPage() {
  const [section, setSection] = useState("Overview");
  const [orders, setOrders] = useState(initialOrders);
  const [bundles, setBundles] = useState(initialBundles);
  const [orderFilter, setOrderFilter] = useState("All");
  const [orderSearch, setOrderSearch] = useState("");
  const [bundleSearch, setBundleSearch] = useState("");
  const [bundleNetwork, setBundleNetwork] = useState("all");
  const [editingBundle, setEditingBundle] = useState(null);
  const [priceValue, setPriceValue] = useState("");
  const [notice, setNotice] = useState("");

  const deliveredRevenue = orders
    .filter((order) => order.status === "Delivered")
    .reduce((total, order) => total + order.total, 0);
  const openOrders = orders.filter((order) => order.status === "Pending" || order.status === "Processing").length;
  const activeBundles = bundles.filter((bundle) => bundle.active).length;

  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus = orderFilter === "All" || order.status === orderFilter;
      const matchesQuery = !query || [order.id, order.phone, order.network, order.bundle, order.status]
        .some((value) => value.toLowerCase().includes(query));
      return matchesStatus && matchesQuery;
    });
  }, [orderFilter, orderSearch, orders]);

  const filteredBundles = useMemo(() => {
    const query = bundleSearch.trim().toLowerCase();
    return bundles.filter((bundle) => {
      const matchesNetwork = bundleNetwork === "all" || bundle.networkKey === bundleNetwork;
      const matchesQuery = !query || [bundle.network, bundle.size, bundle.note || ""]
        .some((value) => value.toLowerCase().includes(query));
      return matchesNetwork && matchesQuery;
    });
  }, [bundleNetwork, bundleSearch, bundles]);

  function updateOrderStatus(orderId, status) {
    setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status } : order));
    setNotice("Order status changed in this preview only; no live order was updated.");
  }

  function startPriceEdit(bundle) {
    setEditingBundle(bundle.id);
    setPriceValue(String(bundle.price));
  }

  function savePrice(bundleId) {
    const price = Number(priceValue);
    if (!Number.isFinite(price) || price <= 0) {
      setNotice("Enter a price greater than zero.");
      return;
    }

    setBundles((current) => current.map((bundle) => bundle.id === bundleId ? { ...bundle, price } : bundle));
    setEditingBundle(null);
    setPriceValue("");
    setNotice("Price changed in this preview only; no live price was updated.");
  }

  function toggleBundle(bundleId) {
    setBundles((current) => current.map((bundle) =>
      bundle.id === bundleId ? { ...bundle, active: !bundle.active } : bundle,
    ));
    setNotice("Availability changed in this preview only; no live bundle was updated.");
  }

  function exportOrders() {
    const rows = [
      ["Order", "Recipient", "Network", "Bundle", "Total (GHS)", "Status", "Time"],
      ...filteredOrders.map((order) => [order.id, order.phone, order.network, order.bundle, order.total, order.status, order.time]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "rae-data-orders-demo.csv";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <main className="admin-shell">
      <header className="admin-topbar">
        <a className="admin-brand" href={paths.home}>
          <span className="admin-brand-mark">R.</span>
          <span>{BRAND_NAME}<small>ADMIN CONSOLE</small></span>
        </a>
        <div className="admin-top-actions">
          <span className="admin-demo-chip"><i /> PREVIEW MODE</span>
          <a className="admin-store-link" href={paths.home}>View storefront <span aria-hidden="true">↗</span></a>
        </div>
      </header>

      <div className="admin-layout">
        <aside className="admin-sidebar">
          <p className="admin-nav-label">WORKSPACE</p>
          <nav aria-label="Admin sections">
            {[
              ["Overview", "▦"],
              ["Orders", "⇄"],
              ["Bundles", "◫"],
            ].map(([label, icon]) => (
              <button
                className={section === label ? "admin-nav-item active" : "admin-nav-item"}
                key={label}
                onClick={() => { setSection(label); setNotice(""); }}
                aria-current={section === label ? "page" : undefined}
              >
                <span aria-hidden="true">{icon}</span>{label}
                {label === "Orders" && openOrders > 0 && <span className="admin-nav-count">{openOrders}</span>}
              </button>
            ))}
          </nav>
          <div className="admin-sidebar-bottom">
            <span className="admin-avatar">R</span>
            <span>Store admin<small>Preview account</small></span>
          </div>
        </aside>

        <section className="admin-content">
          <div className="admin-page-heading">
            <div>
              <p className="admin-breadcrumb">STORE MANAGEMENT <span>/</span> {section.toUpperCase()}</p>
              <h1>{section === "Overview" ? "Good day, admin." : section}</h1>
              <p>{section === "Overview" ? "Here’s what’s happening with your data store today." : section === "Orders" ? "Review orders and update their fulfillment status." : "Manage your network bundles and displayed prices."}</p>
            </div>
            {section === "Orders" && <button className="admin-button secondary" onClick={exportOrders}>↓ Export CSV</button>}
          </div>

          <div className="admin-preview-warning" role="note">
            <span aria-hidden="true">ⓘ</span>
            <p><strong>Demo dashboard</strong> — showing sample data. Changes are temporary and won’t affect customer orders or prices. Add secure admin authentication and a backend before using this for a live store.</p>
          </div>

          {notice && <p className="admin-toast" role="status">{notice}</p>}

          {section === "Overview" && (
            <Overview
              orders={orders}
              revenue={deliveredRevenue}
              openOrders={openOrders}
              activeBundles={activeBundles}
              onViewOrders={() => setSection("Orders")}
              onViewBundles={() => setSection("Bundles")}
              onUpdateStatus={updateOrderStatus}
            />
          )}
          {section === "Orders" && (
            <OrdersSection
              orders={filteredOrders}
              filter={orderFilter}
              search={orderSearch}
              onFilterChange={setOrderFilter}
              onSearchChange={setOrderSearch}
              onUpdateStatus={updateOrderStatus}
            />
          )}
          {section === "Bundles" && (
            <BundlesSection
              bundles={filteredBundles}
              totalCount={bundles.length}
              networkFilter={bundleNetwork}
              search={bundleSearch}
              editingBundle={editingBundle}
              priceValue={priceValue}
              onSearchChange={setBundleSearch}
              onNetworkFilterChange={setBundleNetwork}
              onPriceChange={setPriceValue}
              onEditPrice={startPriceEdit}
              onSavePrice={savePrice}
              onCancelPrice={() => setEditingBundle(null)}
              onToggle={toggleBundle}
            />
          )}
          <footer className="admin-footer">Rae’s Data Gh <span>•</span> Admin preview only</footer>
        </section>
      </div>
    </main>
  );
}

function Overview({ orders, revenue, openOrders, activeBundles, onViewOrders, onViewBundles, onUpdateStatus }) {
  const delivered = orders.filter((order) => order.status === "Delivered").length;
  const stats = [
    ["Delivered sales", formatCurrency(revenue), "Today · sample data", "↗"],
    ["Orders today", String(orders.length), `${delivered} delivered`, "▤"],
    ["Needs attention", String(openOrders), "Pending or processing", "◷"],
    ["Active bundles", String(activeBundles), "Across three networks", "◫"],
  ];

  return (
    <>
      <div className="admin-stats-grid">
        {stats.map(([label, value, caption, icon]) => (
          <article className="admin-stat-card" key={label}>
            <div><span>{label}</span><b aria-hidden="true">{icon}</b></div>
            <strong>{value}</strong>
            <small>{caption}</small>
          </article>
        ))}
      </div>

      <div className="admin-overview-grid">
        <section className="admin-panel sales-panel">
          <div className="admin-panel-heading">
            <div><h2>Weekly sales</h2><p>Sample delivered-order totals</p></div>
            <span className="admin-period">Last 7 days⌄</span>
          </div>
          <div className="sales-chart" role="img" aria-label="Sample sales activity for the last seven days">
            {weeklySales.map(([day, value]) => (
              <div className="sales-column" key={day}>
                <span className="sales-bar-wrap"><i style={{ height: `${value}%` }} /></span>
                <small>{day}</small>
              </div>
            ))}
          </div>
          <div className="chart-footnote"><span><i />Sales activity</span><span>Sample visualization</span></div>
        </section>
        <section className="admin-panel attention-panel">
          <div className="admin-panel-heading">
            <div><h2>Quick actions</h2><p>Common store tasks</p></div>
          </div>
          <button onClick={onViewOrders}><span className="quick-icon">⇄</span><span><strong>Review open orders</strong><small>{openOrders} order(s) need attention</small></span><b>→</b></button>
          <button onClick={onViewBundles}><span className="quick-icon">◫</span><span><strong>Manage bundles</strong><small>Edit sample prices and availability</small></span><b>→</b></button>
        </section>
      </div>

      <section className="admin-panel admin-recent-panel">
        <div className="admin-panel-heading">
          <div><h2>Recent orders</h2><p>Latest sample activity from today</p></div>
          <button className="admin-link-button" onClick={onViewOrders}>View all orders <span aria-hidden="true">→</span></button>
        </div>
        <OrderTable orders={orders.slice(0, 4)} onUpdateStatus={onUpdateStatus} compact />
      </section>
    </>
  );
}

function OrdersSection({ orders, filter, search, onFilterChange, onSearchChange, onUpdateStatus }) {
  return (
    <section className="admin-panel admin-table-panel">
      <div className="admin-panel-heading">
        <div><h2>Orders</h2><p>{orders.length} matching sample order(s)</p></div>
      </div>
      <div className="admin-table-controls">
        <label className="admin-search">
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search order, phone, network..." aria-label="Search orders" />
        </label>
        <label className="admin-filter">
          <span>Status</span>
          <select value={filter} onChange={(event) => onFilterChange(event.target.value)}>
            {filters.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      {orders.length ? <OrderTable orders={orders} onUpdateStatus={onUpdateStatus} /> : <p className="admin-empty">No sample orders match your search.</p>}
    </section>
  );
}

function OrderTable({ orders, onUpdateStatus, compact = false }) {
  return (
    <div className={compact ? "admin-table-wrap compact" : "admin-table-wrap"}>
      <table className="admin-table">
        <thead>
          <tr><th>ORDER</th><th>RECIPIENT</th><th>NETWORK / BUNDLE</th><th>TOTAL</th><th>STATUS</th><th>TIME</th></tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td className="order-id">{order.id}</td>
              <td>{order.phone}</td>
              <td><strong>{order.network}</strong><small>{order.bundle}</small></td>
              <td className="order-total">{formatCurrency(order.total)}</td>
              <td>
                <label className="sr-only" htmlFor={`status-${order.id}`}>Update status for {order.id}</label>
                <select
                  id={`status-${order.id}`}
                  className={`status-select status-${order.status.toLowerCase()}`}
                  value={order.status}
                  onChange={(event) => onUpdateStatus(order.id, event.target.value)}
                >
                  {statuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </td>
              <td className="order-time">{order.time}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function BundlesSection({
  bundles,
  totalCount,
  networkFilter,
  search,
  editingBundle,
  priceValue,
  onSearchChange,
  onNetworkFilterChange,
  onPriceChange,
  onEditPrice,
  onSavePrice,
  onCancelPrice,
  onToggle,
}) {
  return (
    <section className="admin-panel admin-table-panel">
      <div className="admin-panel-heading">
        <div><h2>Bundle catalog</h2><p>{bundles.length} of {totalCount} sample bundles</p></div>
      </div>
      <div className="admin-bundle-categories" role="group" aria-label="Filter bundles by network">
        <button
          className={networkFilter === "all" ? "admin-network-filter active" : "admin-network-filter"}
          aria-pressed={networkFilter === "all"}
          onClick={() => onNetworkFilterChange("all")}
        >
          All networks <span>{totalCount}</span>
        </button>
        {networks.map((network) => (
          <button
            className={networkFilter === network.key ? "admin-network-filter active" : "admin-network-filter"}
            key={network.key}
            aria-pressed={networkFilter === network.key}
            onClick={() => onNetworkFilterChange(network.key)}
          >
            {network.name} <span>{network.plans.length}</span>
          </button>
        ))}
      </div>
      <div className="admin-table-controls">
        <label className="admin-search">
          <span aria-hidden="true">⌕</span>
          <input value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search network or bundle..." aria-label="Search bundles" />
        </label>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table bundle-admin-table">
          <thead><tr><th>NETWORK</th><th>BUNDLE</th><th>PRICE</th><th>AVAILABILITY</th><th>ACTION</th></tr></thead>
          <tbody>
            {bundles.map((bundle) => (
              <tr key={bundle.id}>
                <td><span className={`bundle-network-mark ${bundle.networkKey}`}>{bundle.network === "AirtelTigo" ? "AT" : bundle.network[0]}</span>{bundle.network}</td>
                <td><strong>{bundle.size}</strong>{bundle.note && <small>{bundle.note}</small>}</td>
                <td>
                  {editingBundle === bundle.id
                    ? <div className="price-edit"><span>GH₵</span><input type="number" min="0.01" step="0.01" value={priceValue} onChange={(event) => onPriceChange(event.target.value)} aria-label={`New price for ${bundle.network} ${bundle.size}`} /></div>
                    : <strong>{formatCurrency(bundle.price)}</strong>}
                </td>
                <td>
                  <button
                    className={bundle.active ? "availability-toggle enabled" : "availability-toggle"}
                    onClick={() => onToggle(bundle.id)}
                    aria-pressed={bundle.active}
                  >
                    <i />{bundle.active ? "Available" : "Paused"}
                  </button>
                </td>
                <td>
                  {editingBundle === bundle.id
                    ? <span className="price-actions"><button onClick={() => onSavePrice(bundle.id)}>Save</button><button onClick={onCancelPrice}>Cancel</button></span>
                    : <button className="admin-edit-button" onClick={() => onEditPrice(bundle)}>Edit price</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!bundles.length && <p className="admin-empty">No sample bundles match your search.</p>}
      </div>
    </section>
  );
}

export default AdminPage;
