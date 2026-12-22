import { useEffect, useState } from "react";
import { useParams, useNavigate, Link, useLocation } from "react-router-dom";
import { api, getError } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { Spinner, EmptyState, ErrorState } from "../components/common/UIStates";
import { toast } from "../components/common/Toast";


export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    setError(null);
    api
      .get(`/products/${id}`)
      .then((r) => setProduct(r.data.product))
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    load();
    setQty(1);
    setActiveImg(0);
  }, [id]);

  if (loading) return <Spinner />;
  if (error)
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <ErrorState message={error} onRetry={load} />
      </div>
    );
  if (!product)
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <EmptyState title="Product not found" />
      </div>
    );

  const available = product.availableStock;
  const maxQty = Math.max(1, available);

  const startRequest = () => {
    if (!user) {
      toast("Please log in to request this product", "info");
      navigate("/login", { state: { from: location } });
      return;
    }
    setConfirming(true);
  };

  const handleAddToCart = () => {
    const res = addItem(product, qty);
    if (res.error) toast(res.error, "error");
    else if (res.warning) toast(res.warning, "info");
    else toast(`${product.name} added to cart`);
  };

  const submitRequest = async () => {
    setSubmitting(true);
    try {
      await api.post("/requests", {
        items: [{ product: product._id, quantity: qty }],
        message,
      });
      setConfirming(false);
      toast("Request submitted! We will contact you shortly.");
      navigate("/my-requests");
    } catch (e) {
      toast(getError(e), "error");
    } finally {
      setSubmitting(false);
    }
  };

  const total = (product.price * qty).toFixed(2);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        to="/products"
        className="text-sm text-brand-500 hover:text-brand-800"
      >
        â† Back to products
      </Link>

      <div className="mt-4 grid gap-10 lg:grid-cols-2">
        {/* Images */}
        <div>
          <div className="card aspect-[4/3] overflow-hidden">
            {product.images?.[activeImg] ? (
              <img
                src={product.images[activeImg]}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-6xl text-brand-200">
                ðŸ›ï¸
              </div>
            )}
          </div>
          {product.images?.length > 1 && (
            <div className="mt-3 flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`h-16 w-16 overflow-hidden rounded-lg border-2 ${i === activeImg ? "border-brand-600" : "border-transparent"}`}
                >
                  <img
                    src={img}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {product.category && (
            <Link
              to={`/products?category=${product.category.slug}`}
              className="text-xs font-semibold uppercase tracking-wide text-accent-600"
            >
              {product.category.name}
            </Link>
          )}
          <h1 className="mt-2 font-display text-3xl font-bold text-brand-900">
            {product.name}
          </h1>
          <p className="mt-4 text-3xl font-bold text-brand-900">
            ${Number(product.price).toFixed(2)}
          </p>

          <div className="mt-3">
            {available === 0 ? (
              <span className="badge bg-brand-100 text-brand-500">
                Out of stock
              </span>
            ) : available <= product.lowStockThreshold ? (
              <span className="badge bg-accent-100 text-accent-600">
                Low stock â€” only {available} left
              </span>
            ) : (
              <span className="badge bg-emerald-100 text-emerald-700">
                {available} in stock
              </span>
            )}
          </div>

          {product.description && (
            <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-brand-600">
              {product.description}
            </p>
          )}

          {available > 0 && (
            <div className="mt-8">
              <label className="label">Quantity</label>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-lg border border-brand-200 bg-white">
                  <button
                    className="px-3 py-2 text-brand-700 disabled:opacity-30"
                    disabled={qty <= 1}
                    onClick={() => setQty(qty - 1)}
                  >
                    âˆ’
                  </button>
                  <span className="w-10 text-center text-sm font-semibold">
                    {qty}
                  </span>
                  <button
                    className="px-3 py-2 text-brand-700 disabled:opacity-30"
                    disabled={qty >= maxQty}
                    onClick={() => setQty(qty + 1)}
                  >
                    +
                  </button>
                </div>
                <button className="btn-accent flex-1" onClick={startRequest}>
                  Request to Buy â€” ${total}
                </button>
              </div>
              <button className="btn-outline mt-3 w-full" onClick={handleAddToCart}>
                Add to Cart
              </button>
              <p className="mt-2 text-xs text-brand-400">
                No online payment. We contact you to finalize your order
                personally.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Request confirmation dialog */}
      {confirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/40 p-4">
          <div className="card w-full max-w-md p-6">
            <h3 className="text-lg font-semibold text-brand-900">Confirm purchase request</h3>
            <div className="mt-3 rounded-lg bg-brand-50 p-4 text-sm text-brand-700">
              <p>{qty} Ã— {product.name}</p>
              <p className="mt-1 font-semibold">Total: ${total}</p>
              <p className="mt-2 text-xs text-brand-400">Contacted as: {user?.name} Â· {user?.email} Â· {user?.phone}</p>
            </div>
            <label className="label mt-4">Message to the owner (optional)</label>
            <textarea className="input h-24 resize-none" value={message} onChange={(e) => setMessage(e.target.value)}
              placeholder="Delivery preference, questions, etc." />
            <div className="mt-5 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setConfirming(false)} disabled={submitting}>Cancel</button>
              <button className="btn-accent" onClick={submitRequest} disabled={submitting}>{submitting ? 'Submittingâ€¦' : 'Submit request'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
