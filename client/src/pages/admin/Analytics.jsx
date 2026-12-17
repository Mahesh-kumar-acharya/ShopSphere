import { useEffect, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { api, getError } from "../../services/api";
import StatCard from "../../components/admin/StatCard";
import { Spinner, ErrorState } from "../../components/common/UIStates";

const PIE_COLORS = [
  "#304f72",
  "#4d7cab",
  "#c9922f",
  "#a2bcd6",
  "#6f97bf",
  "#d9a648",
  "#273a50",
  "#8fb0d0",
];

export default function Analytics() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const load = () => {
    setError(null);
    api
      .get("/admin/analytics")
      .then((r) => setData(r.data))
      .catch((e) => setError(getError(e)));
  };
  useEffect(load, []);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!data) return <Spinner />;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-brand-900">
        Analytics
      </h1>
      <p className="text-sm text-brand-400">
        Trends computed from your live MongoDB data.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Registered customers"
          value={data.conversion.totalCustomers}
        />
        <StatCard
          label="Converted customers"
          value={data.conversion.convertedCustomers}
          sub="Made a completed purchase"
          tone="success"
        />
        <StatCard
          label="Conversion rate"
          value={`${data.conversion.conversionRate}%`}
          tone="accent"
        />
        <StatCard
          label="Categories tracked"
          value={data.inventoryByCategory.length}
          sub="Inventory by category"
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="font-semibold text-brand-900">
            Monthly revenue trend
          </h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data.monthlyRevenue}>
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
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue ($)"
                  stroke="#304f72"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="sales"
                  name="Sales count"
                  stroke="#c9922f"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-brand-900">
            Daily sales (last 30 days)
          </h3>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.dailySales}>
                <XAxis
                  dataKey="date"
                  tick={{ fontSize: 10 }}
                  stroke="#a2bcd6"
                  interval={4}
                />
                <YAxis tick={{ fontSize: 11 }} stroke="#a2bcd6" />
                <Tooltip
                  formatter={(v, n) => (n === "revenue" ? `$${v}` : v)}
                  contentStyle={{ borderRadius: 8, fontSize: 12 }}
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue ($)"
                  fill="#4d7cab"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-brand-900">
            Best-selling products (by units)
          </h3>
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
                  barSize={14}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-brand-900">
            Inventory by category
          </h3>
          {data.inventoryByCategory.length === 0 ? (
            <p className="mt-4 text-sm text-brand-400">No data.</p>
          ) : (
            <div className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.inventoryByCategory}
                    dataKey="totalStock"
                    nameKey="_id"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                  >
                    {data.inventoryByCategory.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
