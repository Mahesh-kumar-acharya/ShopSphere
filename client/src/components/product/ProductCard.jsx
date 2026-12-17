import { Link } from "react-router-dom";

const STATUS_STYLES = {
  new: "bg-blue-100 text-blue-700",
  contacted: "bg-amber-100 text-amber-700",
  confirmed: "bg-violet-100 text-violet-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-brand-100 text-brand-500",
  rejected: "bg-red-100 text-red-700",
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`badge ${STATUS_STYLES[status] || "bg-brand-100 text-brand-600"}`}
    >
      {status}
    </span>
  );
}

export default function ProductCard({ product }) {
  const available = Math.max(0, product.stock - product.reservedStock);
  const img = product.images?.[0];

  return (
    <Link
      to={`/products/${product._id}`}
      className="card group overflow-hidden transition-shadow hover:shadow-hover"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-brand-100">
        {img ? (
          <img
            src={img}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-brand-200">
            🛍️
          </div>
        )}
        {available === 0 && (
          <span className="badge absolute left-3 top-3 bg-brand-950/80 text-white">
            Out of stock
          </span>
        )}
        {available > 0 && available <= product.lowStockThreshold && (
          <span className="badge absolute left-3 top-3 bg-accent-500 text-white">
            Only {available} left
          </span>
        )}
      </div>
      <div className="p-4">
        {product.category && (
          <p className="text-xs font-medium uppercase tracking-wide text-brand-400">
            {product.category.name}
          </p>
        )}
        <h3 className="mt-1 font-semibold text-brand-900 group-hover:text-brand-600">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center justify-between">
          <span className="text-lg font-bold text-brand-900">
            ${Number(product.price).toFixed(2)}
          </span>
          <span className="text-xs text-brand-400">
            {available > 0 ? `${available} available` : "Unavailable"}
          </span>
        </div>
      </div>
    </Link>
  );
}
