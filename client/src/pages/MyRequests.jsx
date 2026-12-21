import { useEffect, useState } from "react";
import { api, getError } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { StatusBadge } from "../components/product/ProductCard";
import { Spinner, EmptyState, ErrorState } from "../components/common/UIStates";
import RequestSummary from "../components/product/RequestSummary";

export default function MyRequests() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    api
      .get("/requests/my")
      .then((r) => setData(r.data))
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  /* Remove one item from a request; update the list in place.
     Items have no _id in the DB, so they're addressed by array index.
     If the request had a single item, the whole request is gone server-side
     and dropped from the list too. */
  const removeItem = async (requestId, itemIndex) => {
    if (!window.confirm("Remove this item from the request?")) return;
    setRemovingId(itemIndex);
    try {
      const { data: result } = await api.delete(
        `/requests/my/${requestId}/items/${itemIndex}`,
      );
      setData((prev) => {
        const requests = prev.requests
          .filter((r) => r._id !== requestId || !result.deleted)
          .map((r) =>
            r._id === requestId
              ? {
                  ...r,
                  items: r.items.filter((_, i) => i !== itemIndex),
                }
              : r,
          );
        return { ...prev, requests, total: requests.length };
      });
    } catch (e) {
      alert(getError(e));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-brand-900">
        My purchase requests
      </h1>
      <p className="mt-1 text-sm text-brand-500">
        Track the status of each request. We contact you personally to finalize.
      </p>

      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="mt-6">
          <ErrorState message={error} onRetry={load} />
        </div>
      ) : !data.requests.length ? (
        <div className="mt-6">
          <EmptyState
            title="No requests yet"
            description="Browse our products and submit your first purchase request."
            action={
              <a href="/products" className="btn-primary">
                Browse products
              </a>
            }
          />
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {data.requests.map((r) => (
            <div key={r._id} className="card p-5">
              <button
                className="flex w-full items-center justify-between text-left"
                onClick={() => setOpenId(openId === r._id ? null : r._id)}
              >
                <div>
                  <p className="font-semibold text-brand-900">{r.requestId}</p>
                  <p className="text-xs text-brand-400">
                    {new Date(r.createdAt).toLocaleString()} · {r.items.length}{" "}
                    item(s)
                  </p>
                </div>
                <StatusBadge status={r.status} />
              </button>
              {openId === r._id && (
                <div className="mt-4 border-t border-brand-100 pt-4">
                  {r.status === "new" ? (
                    <div className="divide-y divide-brand-100">
                      {r.items.map((i, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between py-2 text-sm"
                        >
                          <span className="text-brand-800">
                            {i.name}{" "}
                            <span className="text-brand-400">
                              × {i.quantity}
                            </span>
                          </span>
                          <span className="flex items-center gap-3">
                            <span className="font-medium text-brand-900">
                              ${(i.price * i.quantity).toFixed(2)}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removeItem(r._id, idx);
                              }}
                              disabled={removingId === idx}
                              className="rounded px-2 py-1 text-xs font-medium text-red-500 hover:bg-red-50 disabled:opacity-50"
                              title="Remove item"
                            >
                              {removingId === idx ? "Removing…" : "Remove"}
                            </button>
                          </span>
                        </div>
                      ))}
                      <div className="flex items-center justify-between border-t border-brand-100 pt-3 text-sm font-semibold">
                        <span>Total</span>
                        <span>
                          $
                          {r.items
                            .reduce((s, i) => s + i.price * i.quantity, 0)
                            .toFixed(2)}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <RequestSummary request={r} />
                  )}
                  {r.message && (
                    <p className="mt-3 rounded-lg bg-brand-50 p-3 text-sm text-brand-600">
                      Your message: {r.message}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-brand-400">
                    We will contact you at{" "}
                    {r.customerDetails?.phone || user?.phone}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
