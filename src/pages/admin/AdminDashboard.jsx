import { useState, useEffect } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import { adminFetch } from "../../lib/adminApi.js";

function StatCard({ label, value, sub, warning }) {
  return (
    <div className={`stat-card${warning ? " stat-card-warning" : ""}`}>
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
      {sub && <span className="stat-sub">{sub}</span>}
    </div>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [dataMart, setDataMart] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminFetch("/api/admin/stats")
      .then(setStats)
      .catch((err) => {
        if (err.message === "UNAUTHORIZED") window.location.reload();
        else setError("Could not load dashboard.");
      });

    adminFetch("/api/admin/wallet")
      .then((d) => setWallet(d.wallet))
      .catch(() => setWallet(null));

    adminFetch("/api/admin/datamart-wallet")
      .then((d) => setDataMart(d.wallet))
      .catch((err) => setDataMart({ error: err.message }));
  }, []);

  if (error) return <p className="form-notice" role="alert">{error}</p>;
  if (!stats) return <p>Loading…</p>;

  return (
    <section className="admin-dashboard" aria-label="Store overview">
      <div className="stat-cards">
        {wallet && (
          <StatCard
            label="Data Sika wallet"
            value={`GH₵${wallet.balance.toFixed(2)}`}
            sub={wallet.spend_cap ? `Cap: GH₵${wallet.spend_cap}` : null}
            warning={wallet.balance < 10}
          />
        )}
        {dataMart && (
          <StatCard
            label="DataMart wallet"
            value={dataMart.error ? "Unavailable" : `GH₵${dataMart.balance.toFixed(2)}`}
            sub={dataMart.error}
            warning={Boolean(dataMart.error) || dataMart.balance < 10}
          />
        )}
        <StatCard label="Today" value={`GH₵${stats.today.revenue.toFixed(2)}`} sub={`${stats.today.orders} orders`} />
        <StatCard label="This week" value={`GH₵${stats.week.revenue.toFixed(2)}`} sub={`${stats.week.orders} orders`} />
        <StatCard label="This month" value={`GH₵${stats.month.revenue.toFixed(2)}`} sub={`${stats.month.orders} orders`} />
        <StatCard label="Delivered" value={stats.totalDelivered} />
        <StatCard label="Failed" value={stats.totalFailed} />
        <StatCard label="Refunds needed" value={stats.refundsNeeded} warning={stats.refundsNeeded > 0} />
      </div>

      <div className="chart-panel">
        <h2>Revenue, last 14 days</h2>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={stats.daily}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e4e9e1" />
            <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} fontSize={12} />
            <YAxis fontSize={12} />
            <Tooltip formatter={(value) => `GH₵${value}`} />
            <Line type="monotone" dataKey="revenue" stroke="#1b6545" strokeWidth={3} dot={false} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default AdminDashboard;