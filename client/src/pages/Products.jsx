import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, getError } from "../services/api";
import ProductCard from "../components/product/ProductCard";
import {
  ProductCardSkeleton,
  EmptyState,
  ErrorState,
} from "../components/common/UIStates";

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState(params.get("search") || "");

  const filters = {
    search: params.get("search") || "",
    category: params.get("category") || "",
    sort: params.get("sort") || "newest",
    inStock: params.get("inStock") || "",
    page: Number(params.get("page") || 1),
  };

  useEffect(() => {
    api
      .get("/products/categories")
      .then((r) => setCategories(r.data.categories))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError(null);
    api
      .get("/products", { params: filters })
      .then((r) => setData(r.data))
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));
  }, [params]);

  const update = (patch, resetPage = true) => {
    const next = { ...filters, ...patch };
    if (resetPage) next.page = 1;
    setParams(
      Object.fromEntries(
        Object.entries(next).filter(([, v]) => v !== "" && v != null),
      ),
    );
  };

  const activeCategory = categories.find((c) => c.slug === filters.category);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-brand-900">
            {activeCategory ? activeCategory.name : "All products"}
          </h1>
          <p className="mt-1 text-sm text-brand-500">
            {loading ? "Loading…" : `${data.total} product(s) found`}
          </p>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            update({ search });
          }}
        >
          <input
            className="input sm:w-64"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="btn-primary">Search</button>
        </form>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[220px_1fr]">
        {/* Sidebar filters */}
        <aside className="space-y-6">
          <div>
            <h3 className="label">Category</h3>
            <div className="space-y-1">
              <button
                onClick={() => update({ category: "" })}
                className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${!filters.category ? "bg-brand-800 text-white" : "text-brand-600 hover:bg-brand-100"}`}
              >
                All categories
              </button>
              {categories.map((c) => (
                <button
                  key={c._id}
                  onClick={() => update({ category: c.slug })}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${filters.category === c.slug ? "bg-brand-800 text-white" : "text-brand-600 hover:bg-brand-100"}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="label">Sort by</h3>
            <select
              className="input"
              value={filters.sort}
              onChange={(e) => update({ sort: e.target.value })}
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low → high</option>
              <option value="price_desc">Price: high → low</option>
              <option value="name">Name A–Z</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-brand-700">
            <input
              type="checkbox"
              checked={filters.inStock === "true"}
              onChange={(e) =>
                update({ inStock: e.target.checked ? "true" : "" })
              }
            />
            In stock only
          </label>
        </aside>

        {/* Grid */}
        <div>
          {loading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={() => update({})} />
          ) : data.products.length === 0 ? (
            <EmptyState
              title="No products found"
              description="Try adjusting your search or filters."
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {data.products.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
              {data.pages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  {Array.from({ length: data.pages }).map((_, i) => (
                    <button
                      key={i}
                      onClick={() => update({ page: i + 1 }, false)}
                      className={`h-9 w-9 rounded-lg text-sm font-semibold ${filters.page === i + 1 ? "bg-brand-800 text-white" : "bg-white text-brand-600 hover:bg-brand-100"}`}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
