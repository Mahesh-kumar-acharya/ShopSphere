import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const links = [
  { to: "/admin", label: "Dashboard", icon: "▦", end: true },
  { to: "/admin/inventory", label: "Inventory", icon: "▤" },
  { to: "/admin/requests", label: "Requests", icon: "✉" },
  { to: "/admin/customers", label: "Customers", icon: "☺" },
  { to: "/admin/sales", label: "Sales", icon: "$" },
  { to: "/admin/analytics", label: "Analytics", icon: "◔" },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-brand-50">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-brand-100 bg-brand-950 text-white md:flex">
        <div className="flex h-16 items-center px-5">
          <span className="font-display text-xl font-bold">ShopSphere</span>
          <span className="ml-1 h-1.5 w-1.5 rounded-full bg-accent-400" />
        </div>
        <nav className="mt-2 flex-1 space-y-1 px-3">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-brand-800 text-white"
                    : "text-brand-200 hover:bg-brand-900 hover:text-white"
                }`
              }
            >
              <span className="w-5 text-center opacity-70">{l.icon}</span>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-brand-900 p-4">
          <p className="truncate text-sm font-medium">{user?.name}</p>
          <p className="truncate text-xs text-brand-400">{user?.email}</p>
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => navigate("/")}
              className="flex-1 rounded-lg bg-brand-900 px-3 py-2 text-xs font-semibold hover:bg-brand-800"
            >
              Store
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 rounded-lg bg-brand-800/60 px-3 py-2 text-xs font-semibold hover:bg-red-600"
            >
              Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <div className="flex items-center gap-2 overflow-x-auto border-b border-brand-100 bg-white px-4 py-3 md:hidden">
          <span className="font-display font-bold text-brand-900">Admin</span>
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${isActive ? "bg-brand-800 text-white" : "bg-brand-100 text-brand-700"}`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
