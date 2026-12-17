import { useEffect, useState } from "react";
import { api, getError } from "../../services/api";
import {
  Spinner,
  EmptyState,
  ErrorState,
} from "../../components/common/UIStates";
import StatCard from "../../components/admin/StatCard";

export default function Sales() {
  const [data, setData] = useState(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    api
      .get("/admin/sales", { params: { from, to } })
      .then((r) => setData(r.data))
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));
  };
  useEffect(load, [from, to]);

  if (loading && !data) return <Spinner />;
  if (error && !data) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-900">
            Sales
          </h1>
          <p className="text-sm text-brand-400">
            Revenue from completed sales only.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            className="input w-40"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
          <input
            type="date"
            className="input w-40"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
          <a
            className="btn-outline"
            href={`/api/admin/sales/export${from || to ? `?${new URLSearchParams({ from, to })}` : ""}`}
            onClick={(e) => {
              e.preventDefault();
              window.open(
                `/api/admin/sales/export${from || to ? `?${new URLSearchParams({ from, to })}` : ""}`,
                "_blank",
              );
            }}
          >
            Export CSV
          </a>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard
          label="Total revenue"
          value={`$${Number(data.totalRevenue).toFixed(2)}`}
          tone="success"
        />
        <StatCard label="Completed sales" value={data.totalSales} />
        <StatCard label="Showing" value={data.total} sub="filtered result(s)" />
      </div>

      {data.sales.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon="💵"
            title="No sales recorded"
            description="Sales appear here when requests are marked completed."
          />
        </div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-brand-100 text-left text-xs uppercase text-brand-400">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Request</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {data.sales.map((s) => (
                <tr key={s._id} className="hover:bg-brand-50/60">
                  <td className="px-4 py-3 text-brand-600">
                    {new Date(s.completedAt).toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-brand-800">
                    {s.purchaseRequest?.requestId || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-brand-900">{s.customer?.name}</p>
                    <p className="text-xs text-brand-400">
                      {s.customer?.email}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-brand-600">
                    {s.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${s.paymentStatus === "paid" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}
                    >
                      {s.paymentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-brand-900">
                    ${Number(s.totalAmount).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
