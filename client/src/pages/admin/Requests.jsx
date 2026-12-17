import { useEffect, useState } from "react";
import { api, getError } from "../../services/api";
import {
  Spinner,
  EmptyState,
  ErrorState,
} from "../../components/common/UIStates";
import { StatusBadge } from "../../components/product/ProductCard";
import RequestSummary from "../../components/product/RequestSummary";
import { toast } from "../../components/common/Toast";
import ConfirmDialog from "../../components/common/ConfirmDialog";

const FILTERS = [
  "",
  "new",
  "contacted",
  "confirmed",
  "completed",
  "cancelled",
  "rejected",
];
/* which transitions the admin can trigger per status */
const ACTIONS = {
  new: ["contacted", "confirmed", "rejected"],
  contacted: ["confirmed", "rejected", "cancelled"],
  confirmed: ["completed", "cancelled"],
};
const ACTION_LABELS = {
  contacted: "Mark contacted",
  confirmed: "Confirm (reserve stock)",
  rejected: "Reject",
  cancelled: "Cancel (release stock)",
  completed: "Complete sale (deduct stock)",
};

export default function Requests() {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null); // open detail
  const [confirmAction, setConfirmAction] = useState(null); // {request, status}
  const [busy, setBusy] = useState(false);

  const load = () => {
    setLoading(true);
    setError(null);
    api
      .get("/admin/requests", { params: { status, search } })
      .then((r) => setData(r.data))
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));
  };
  useEffect(load, [status, search]);

  const applyStatus = async () => {
    setBusy(true);
    try {
      await api.patch(`/admin/requests/${confirmAction.request._id}/status`, {
        status: confirmAction.status,
      });
      toast(`Request marked ${confirmAction.status}`);
      setConfirmAction(null);
      setSelected(null);
      load();
    } catch (err) {
      toast(getError(err), "error");
    } finally {
      setBusy(false);
    }
  };

  const openDetail = async (r) => {
    try {
      const res = await api.get(`/admin/requests/${r._id}`);
      setSelected(res.data.request);
    } catch (err) {
      toast(getError(err), "error");
    }
  };

  if (loading && !data) return <Spinner />;
  if (error && !data) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-900">
            Purchase requests
          </h1>
          <p className="text-sm text-brand-400">
            {data?.total ?? 0} request(s)
          </p>
        </div>
        <div className="flex gap-2">
          <input
            className="input sm:w-56"
            placeholder="Search ID / customer…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="input w-40"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {FILTERS.map((f) => (
              <option key={f} value={f}>
                {f || "All statuses"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {data.requests.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon="✉️"
            title="No requests"
            description="No purchase requests match this filter."
          />
        </div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-brand-100 text-left text-xs uppercase text-brand-400">
              <tr>
                <th className="px-4 py-3">Request</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Est. total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {data.requests.map((r) => {
                const total = r.items.reduce(
                  (s, i) => s + i.price * i.quantity,
                  0,
                );
                return (
                  <tr
                    key={r._id}
                    className="cursor-pointer hover:bg-brand-50/60"
                    onClick={() => openDetail(r)}
                  >
                    <td className="px-4 py-3">
                      <span className="font-medium text-brand-900">
                        {r.requestId}
                      </span>
                      <p className="text-xs text-brand-400">
                        {new Date(r.createdAt).toLocaleString()}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-brand-800">
                        {r.customer?.name || r.customerDetails?.name}
                      </p>
                      <p className="text-xs text-brand-400">
                        {r.customerDetails?.phone}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-brand-600">
                      {r.items.length}
                    </td>
                    <td className="px-4 py-3 font-semibold">
                      ${total.toFixed(2)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div
                        className="flex justify-end gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {(ACTIONS[r.status] || []).map((a) => (
                          <button
                            key={a}
                            className={`rounded-md px-2 py-1 text-xs font-semibold ${a === "rejected" || a === "cancelled" ? "text-red-600 hover:bg-red-50" : "text-brand-700 hover:bg-brand-100"}`}
                            onClick={() =>
                              setConfirmAction({ request: r, status: a })
                            }
                          >
                            {ACTION_LABELS[a].split(" (")[0]}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-brand-950/40"
          onClick={() => setSelected(null)}
        >
          <div
            className="h-full w-full max-w-md overflow-y-auto bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-brand-900">
                {selected.requestId}
              </h3>
              <StatusBadge status={selected.status} />
            </div>
            <div className="mt-4 rounded-lg bg-brand-50 p-4 text-sm">
              <p className="font-medium text-brand-900">
                {selected.customer?.name || selected.customerDetails?.name}
              </p>
              <p className="text-brand-600">
                {selected.customerDetails?.email}
              </p>
              <p className="text-brand-600">
                {selected.customerDetails?.phone}
              </p>
            </div>
            <div className="mt-4">
              <RequestSummary request={selected} />
            </div>
            {selected.message && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                Customer message: {selected.message}
              </p>
            )}
            {selected.contactNotes?.length > 0 && (
              <div className="mt-4">
                <h4 className="text-xs font-semibold uppercase text-brand-400">
                  Contact notes
                </h4>
                <ul className="mt-2 space-y-1.5 text-sm text-brand-600">
                  {selected.contactNotes.map((n, i) => (
                    <li key={i}>
                      • {n.note}{" "}
                      <span className="text-xs text-brand-300">
                        ({new Date(n.createdAt).toLocaleString()})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-6 space-y-2">
              {(ACTIONS[selected.status] || []).map((a) => (
                <button
                  key={a}
                  className={
                    (a === "rejected" || a === "cancelled"
                      ? "btn-danger"
                      : "btn-primary") + " w-full"
                  }
                  onClick={() =>
                    setConfirmAction({ request: selected, status: a })
                  }
                >
                  {ACTION_LABELS[a]}
                </button>
              ))}
              {ACTIONS[selected.status]?.length === 0 && (
                <p className="text-sm text-brand-400">
                  This request is final — no further actions.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmAction}
        busy={busy}
        title={`Change status to "${confirmAction?.status}"?`}
        message={
          confirmAction?.status === "confirmed"
            ? "The requested stock will be reserved and unavailable to other customers."
            : confirmAction?.status === "completed"
              ? "Stock will be permanently deducted and a sale recorded."
              : confirmAction?.status === "cancelled"
                ? "Any reserved stock will be released back to inventory."
                : "This will update the request status."
        }
        confirmLabel="Yes, continue"
        onCancel={() => setConfirmAction(null)}
        onConfirm={applyStatus}
      />
    </div>
  );
}
