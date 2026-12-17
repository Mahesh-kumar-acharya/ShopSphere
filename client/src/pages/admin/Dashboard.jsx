import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import { api, getError } from "../../services/api";
import StatCard from "../../components/admin/StatCard";
import { Spinner, ErrorState } from "../../components/common/UIStates";
import { StatusBadge } from "../../components/product/ProductCard";

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    api
      .get("/admin/dashboard")
      .then((r) => setData(r.data))
      .catch((e) => setError(getError(e)));
  };
  useEffect(load, []);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Spinner />;

  const s = data.stats;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-brand-900">
        Dashboard
      </h1>
      <p className="text-sm text-brand-400">
        Live business overview — computed from real data.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Products"
          value={s.totalProducts}
          sub={`${s.totalInventoryQty} units in inventory`}
        />
        <StatCard
          label="Customers"
          value={s.totalCustomers}
          sub="Registered accounts"
        />
        <StatCard
          label="New requests"
          value={s.newRequests}
          sub={`${s.pendingRequests} pending · ${s.confirmedRequests} confirmed`}
          tone="accent"
        />
        <StatCard
          label="Total revenue"
          value={`$${Number(s.totalRevenue).toFixed(2)}`}
          sub={`${s.completedSales} completed sale(s)`}
          tone="success"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="This month"
          value={`$${Number(s.monthRevenue).toFixed(2)}`}
          sub="Revenue from completed sales"
        />
        <StatCard
          label="Today"
          value={`$${Number(s.todayRevenue).toFixed(2)}`}
          sub={`${s.todaySales} sale(s) today`}
        />
        <StatCard
          label="Low stock"
          value={s.lowStockCount}
          sub="Products at/below threshold"
          tone={s.lowStockCount ? "warning" : "default"}
        />
        <StatCard
          label="Pending requests"
          value={s.pendingRequests}
          sub="Awaiting contact or confirmation"
          tone={s.pendingRequests ? "accent" : "default"}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-semibold text-brand-900">Monthly revenue</h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.monthlyRevenue}>
                <defs>
                  <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4d7cab" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#4d7cab" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 11 }}
                  stroke="#a2bcd6"
                />
                <YAxis tick={{ fontSize: 11 }} stroke="#a2bcd6" />
                <Tooltip
                  formatter={(v) => `$${v}`}
                  contentStyle={{ borderRadius: 8, fontSize: 12 }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#304f72"
                  strokeWidth={2}
                  fill="url(#rev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-brand-900">
            Best-selling products
          </h3>
          {data.bestSellers.length === 0 ? (
            <p className="mt-4 text-sm text-brand-400">
              No completed sales yet.
            </p>
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.bestSellers} layout="vertical">
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11 }}
                    stroke="#a2bcd6"
                    allowDecimals={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="_id"
                    width={110}
                    tick={{ fontSize: 11 }}
                    stroke="#304f72"
                  />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Bar
                    dataKey="unitsSold"
                    fill="#c9922f"
                    radius={[0, 6, 6, 0]}
                    barSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-semibold text-brand-900">
            Most requested products
          </h3>
          {data.mostRequested.length === 0 ? (
            <p className="mt-4 text-sm text-brand-400">No requests yet.</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-brand-400">
                  <th className="py-2">Product</th>
                  <th className="py-2 text-right">Times requested</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-100">
                {data.mostRequested.map((m) => (
                  <tr key={m._id}>
                    <td className="py-2 text-brand-800">{m._id}</td>
                    <td className="py-2 text-right font-semibold">
                      {m.timesRequested}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-brand-900">
              Recent customer requests
            </h3>
            <Link
              to="/admin/requests"
              className="text-xs font-semibold text-brand-600 hover:text-brand-900"
            >
              View all →
            </Link>
          </div>
          {data.recentRequests.length === 0 ? (
            <p className="mt-4 text-sm text-brand-400">No requests yet.</p>
          ) : (
            <div className="mt-3 divide-y divide-brand-100">
              {data.recentRequests.map((r) => (
                <div
                  key={r._id}
                  className="flex items-center justify-between py-2.5 text-sm"
                >
                  <div>
                    <p className="font-medium text-brand-800">
                      {r.requestId} · {r.customer?.name}
                    </p>
                    <p className="text-xs text-brand-400">
                      {new Date(r.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
