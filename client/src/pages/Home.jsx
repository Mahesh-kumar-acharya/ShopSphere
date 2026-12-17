import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, getError } from "../services/api";
import ProductCard from "../components/product/ProductCard";
import {
  ProductCardSkeleton,
  EmptyState,
  ErrorState,
} from "../components/common/UIStates";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([api.get("/products?limit=8"), api.get("/products/categories")])
      .then(([p, c]) => {
        setProducts(p.data.products);
        setCategories(c.data.categories);
      })
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-brand-950 text-white">
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent-400">
            Curated. Reserved. Delivered by hand.
          </p>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">
            A catalogue you can trust, with service that's personal.
          </h1>
          <p className="mt-4 max-w-xl text-brand-200">
            Browse our premium selection, submit a purchase request, and we'll
            contact you personally by email or WhatsApp to finalize your order.
            No payment needed online.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/products" className="btn-accent">
              Browse products
            </Link>
            <Link
              to="/about"
              className="btn-outline !border-brand-700 !bg-transparent !text-white hover:!bg-brand-900"
            >
              How it works
            </Link>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        {/* Categories */}
        {categories.length > 0 && (
          <section>
            <h2 className="font-display text-2xl font-bold text-brand-900">
              Shop by category
            </h2>
            <div className="mt-5 flex flex-wrap gap-2">
              {categories.map((c) => (
                <Link
                  key={c._id}
                  to={`/products?category=${c.slug}`}
                  className="rounded-full border border-brand-200 bg-white px-4 py-2 text-sm font-medium text-brand-700 transition-colors hover:border-brand-500 hover:text-brand-900"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Featured products */}
        <section className="mt-14">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold text-brand-900">
              Latest products
            </h2>
            <Link
              to="/products"
              className="text-sm font-semibold text-brand-600 hover:text-brand-900"
            >
              View all →
            </Link>
          </div>
          {loading ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="mt-6">
              <ErrorState message={error} onRetry={load} />
            </div>
          ) : products.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No products yet"
                description="Check back soon — our catalogue is being curated."
              />
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </section>

        {/* How it works */}
        <section className="mt-20 grid gap-6 md:grid-cols-3">
          {[
            [
              "1 · Request",
              "Pick any product and submit a purchase request — no online payment, ever.",
            ],
            [
              "2 · We contact you",
              "Our team confirms availability and reaches out by email or WhatsApp.",
            ],
            [
              "3 · Finalize",
              "Complete your order personally with the business owner.",
            ],
          ].map(([t, d]) => (
            <div key={t} className="card p-6">
              <h3 className="font-semibold text-brand-900">{t}</h3>
              <p className="mt-2 text-sm text-brand-500">{d}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
