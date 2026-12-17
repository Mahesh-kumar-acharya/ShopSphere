import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useState } from "react";

const customerLinks = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/my-requests", label: "My Requests" },
  { to: "/about", label: "About" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-baseline gap-1">
          <span className="font-display text-2xl font-bold text-brand-900">
            ShopSphere
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-accent-500" />
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {customerLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${isActive ? "text-brand-900" : "text-brand-500 hover:text-brand-800"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {user.role === "admin" && (
                <Link to="/admin" className="btn-accent !py-2">
                  Dashboard
                </Link>
              )}
              <span className="text-sm text-brand-600">
                Hi, {user.name.split(" ")[0]}
              </span>
              <button onClick={handleLogout} className="btn-outline !py-2">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-brand-600 hover:text-brand-900"
              >
                Login
              </Link>
              <Link to="/register" className="btn-primary !py-2">
                Create account
              </Link>
            </>
          )}
        </div>

        <button
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          <svg
            className="h-6 w-6 text-brand-800"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {open ? (
              <path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <div className="border-t border-brand-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {customerLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="text-sm font-medium text-brand-700"
              >
                {l.label}
              </NavLink>
            ))}
            <div className="mt-2 border-t border-brand-100 pt-3">
              {user ? (
                <>
                  {user.role === "admin" && (
                    <Link to="/admin" className="btn-accent mb-2 w-full">
                      Dashboard
                    </Link>
                  )}
                  <button onClick={handleLogout} className="btn-outline w-full">
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex gap-2">
                  <Link to="/login" className="btn-outline flex-1">
                    Login
                  </Link>
                  <Link to="/register" className="btn-primary flex-1">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
