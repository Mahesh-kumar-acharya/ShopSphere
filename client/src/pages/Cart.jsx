import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";
import { api, getError } from "../services/api";
import { toast } from "../components/common/Toast";
import { EmptyState } from "../components/common/UIStates";

export default function Cart() {
  const {
    items,
    increase,
    decrease,
    removeItem,
    clearCart,
    totalItems,
    totalValue,
  } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const submitCart = async () => {
    setSubmitting(true);
    try {
      await api.post("/requests", {
        items: items.map((i) => ({ product: i.id, quantity: i.quantity })),
        message: "Submitted from cart",
      });
      clearCart();
      toast("Request submitted! We will contact you shortly.");
      navigate("/my-requests");
    } catch (e) {
      toast(getError(e), "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0)
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <h1 className="font-display text-3xl font-bold text-brand-900">
          Your cart
        </h1>
        <div className="mt-8">
          <EmptyState
            title="Your cart is empty"
            description="Browse our products and add items to your cart."
            action={
              <Link to="/products" className="btn-primary mt-4">
                Browse products
              </Link>
            }
          />
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold text-brand-900">
          Your cart{" "}
          <span className="text-base font-normal text-brand-500">
            ({totalItems} item{totalItems !== 1 && "s"})
          </span>
        </h1>
        <button
          onClick={clearCart}
          className="text-sm text-red-600 hover:text-red-700"
        >
          Clear cart
        </button>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Items */}
        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="card flex items-center gap-4 p-4">
              <Link to={`/products/${item.id}`} className="shrink-0">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 rounded-lg object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-brand-100 text-2xl text-brand-300">
                    🛍️
                  </div>
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link
                  to={`/products/${item.id}`}
                  className="block truncate font-semibold text-brand-900 hover:text-brand-600"
                >
                  {item.name}
                </Link>
                <p className="mt-1 text-sm text-brand-500">
                  ${Number(item.price).toFixed(2)} each
                </p>
                <div className="mt-2 flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-brand-200 bg-white">
                    <button
                      className="px-3 py-1.5 text-brand-700 disabled:opacity-30"
                      onClick={() => decrease(item.id)}
                      aria-label={`Decrease quantity of ${item.name}`}
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>
                    <button
                      className="px-3 py-1.5 text-brand-700 disabled:opacity-30"
                      onClick={() => increase(item.id)}
                      disabled={item.quantity >= item.stock}
                      title={
                        item.quantity >= item.stock
                          ? "Stock limit reached"
                          : undefined
                      }
                      aria-label={`Increase quantity of ${item.name}`}
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
                {item.quantity >= item.stock && (
                  <p className="mt-1 text-xs text-accent-600">
                    Max stock ({item.stock}) in cart
                  </p>
                )}
              </div>
              <div className="text-right font-bold text-brand-900">
                ${(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <aside className="card h-fit p-6">
          <h2 className="font-semibold text-brand-900">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-brand-500">Total items</dt>
              <dd className="font-medium">{totalItems}</dd>
            </div>
            <div className="flex justify-between border-t border-brand-100 pt-2 text-base">
              <dt className="font-semibold text-brand-900">Total value</dt>
              <dd className="font-bold text-brand-900">
                ${totalValue.toFixed(2)}
              </dd>
            </div>
          </dl>
          {user ? (
            <button
              className="btn-accent mt-6 w-full"
              onClick={submitCart}
              disabled={submitting}
            >
              {submitting ? "Submitting…" : "Proceed to purchase request"}
            </button>
          ) : (
            <Link
              to="/login"
              className="btn-primary mt-6 block w-full text-center"
            >
              Log in to submit request
            </Link>
          )}
          <Link
            to="/products"
            className="mt-3 block text-center text-sm text-brand-500 hover:text-brand-800"
          >
            Continue shopping
          </Link>
          <p className="mt-4 text-xs text-brand-400">
            No online payment. We contact you to finalize your order personally.
          </p>
        </aside>
      </div>
    </div>
  );
}
