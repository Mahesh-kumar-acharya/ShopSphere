import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-brand-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <span className="font-display text-xl font-bold text-brand-900">
            ShopSphere
          </span>
          <p className="mt-2 text-sm text-brand-500">
            A curated catalogue, personally served. Browse online, request to
            buy, and we contact you directly to finalize your order.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-brand-900">Shop</h4>
          <ul className="mt-3 space-y-2 text-sm text-brand-500">
            <li>
              <Link to="/products" className="hover:text-brand-800">
                All products
              </Link>
            </li>
            <li>
              <Link to="/my-requests" className="hover:text-brand-800">
                My requests
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-brand-800">
                About us
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold text-brand-900">
            How ordering works
          </h4>
          <ol className="mt-3 space-y-1.5 text-sm text-brand-500">
            <li>1. Request the products you want</li>
            <li>2. We review availability & contact you</li>
            <li>3. Finalize by email or WhatsApp</li>
          </ol>
        </div>
      </div>
      <div className="border-t border-brand-100 py-4 text-center text-xs text-brand-400">
        © {new Date().getFullYear()} ShopSphere. All rights reserved.
      </div>
    </footer>
  );
}
