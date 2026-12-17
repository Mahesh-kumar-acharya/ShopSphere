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
                  <RequestSummary request={r} />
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
