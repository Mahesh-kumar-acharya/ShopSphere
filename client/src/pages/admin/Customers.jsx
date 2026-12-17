import { useEffect, useState } from "react";
import { api, getError } from "../../services/api";
import {
  Spinner,
  EmptyState,
  ErrorState,
} from "../../components/common/UIStates";
import { StatusBadge } from "../../components/product/ProductCard";
import { toast } from "../../components/common/Toast";

export default function Customers() {
  const [data, setData] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null); // detail: {customer, requests, sales}
  const [note, setNote] = useState("");

  const load = () => {
    setLoading(true);
    setError(null);
    api
      .get("/admin/customers", { params: { search } })
      .then((r) => setData(r.data))
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));
  };
  useEffect(load, [search]);

  const openDetail = async (c) => {
    try {
      const r = await api.get(`/admin/customers/${c._id}`);
      setSelected(r.data);
      setNote("");
    } catch (err) {
      toast(getError(err), "error");
    }
  };

  const addNote = async () => {
    if (!note.trim()) return;
    try {
      await api.post(`/admin/customers/${selected.customer._id}/notes`, {
        note,
      });
      toast("Note added");
      const r = await api.get(`/admin/customers/${selected.customer._id}`);
      setSelected(r.data);
      setNote("");
    } catch (err) {
      toast(getError(err), "error");
    }
  };

  if (loading && !data) return <Spinner />;
  if (error && !data) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-900">
            Customers
          </h1>
          <p className="text-sm text-brand-400">
            {data?.total ?? 0} registered customer(s)
          </p>
        </div>
        <input
          className="input sm:w-64"
          placeholder="Search name, email, phone…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {data.customers.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon="☺"
            title="No customers"
            description="No registered customers match your search."
          />
        </div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-brand-100 text-left text-xs uppercase text-brand-400">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Requests</th>
                <th className="px-4 py-3">Completed</th>
                <th className="px-4 py-3">Total spent</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {data.customers.map((c) => (
                <tr
                  key={c._id}
                  className="cursor-pointer hover:bg-brand-50/60"
                  onClick={() => openDetail(c)}
                >
                  <td className="px-4 py-3">
                    <p className="font-medium text-brand-900">{c.name}</p>
                    <p className="text-xs text-brand-400">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 text-brand-600">{c.phone}</td>
                  <td className="px-4 py-3 text-brand-500">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 font-semibold">{c.totalRequests}</td>
                  <td className="px-4 py-3">{c.completedRequests}</td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">
                    ${Number(c.totalSpent).toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right text-xs font-semibold text-brand-600">
                    View →
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-brand-950/40"
          onClick={() => setSelected(null)}
        >
          <div
            className="h-full w-full max-w-md overflow-y-auto bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-semibold text-brand-900">
              {selected.customer.name}
            </h3>
            <p className="text-sm text-brand-500">
              {selected.customer.email} · {selected.customer.phone}
            </p>

            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase text-brand-400">
                Internal notes
              </h4>
              <ul className="mt-2 space-y-1.5 text-sm text-brand-600">
                {(selected.customer.internalNotes || []).map((n, i) => (
                  <li key={i} className="rounded-lg bg-brand-50 p-2">
                    • {n.note}{" "}
                    <span className="text-xs text-brand-300">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </li>
                ))}
                {!selected.customer.internalNotes?.length && (
                  <li className="text-brand-300">No notes yet.</li>
                )}
              </ul>
              <div className="mt-2 flex gap-2">
                <input
                  className="input"
                  placeholder="Add internal note…"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <button className="btn-primary" onClick={addNote}>
                  Add
                </button>
              </div>
            </div>

            <h4 className="mt-6 text-xs font-semibold uppercase text-brand-400">
              Purchase requests
            </h4>
            <div className="mt-2 divide-y divide-brand-100">
              {selected.requests.map((r) => (
                <div
                  key={r._id}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <span className="text-brand-800">{r.requestId}</span>
                  <StatusBadge status={r.status} />
                </div>
              ))}
              {!selected.requests.length && (
                <p className="py-2 text-sm text-brand-300">No requests.</p>
              )}
            </div>

            <h4 className="mt-6 text-xs font-semibold uppercase text-brand-400">
              Completed purchases
            </h4>
            <div className="mt-2 divide-y divide-brand-100">
              {selected.sales.map((s) => (
                <div
                  key={s._id}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <span className="text-brand-600">
                    {new Date(s.completedAt).toLocaleDateString()} ·{" "}
                    {s.items.length} item(s)
                  </span>
                  <span className="font-semibold text-emerald-700">
                    ${Number(s.totalAmount).toFixed(2)}
                  </span>
                </div>
              ))}
              {!selected.sales.length && (
                <p className="py-2 text-sm text-brand-300">
                  No completed purchases.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
