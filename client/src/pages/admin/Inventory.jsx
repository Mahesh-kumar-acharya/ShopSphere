import { useEffect, useState } from "react";
import { api, getError } from "../../services/api";
import {
  Spinner,
  EmptyState,
  ErrorState,
} from "../../components/common/UIStates";
import { toast } from "../../components/common/Toast";
import ConfirmDialog from "../../components/common/ConfirmDialog";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  lowStockThreshold: 5,
  category: "",
  images: "",
};

export default function Inventory() {
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null); // product being edited
  const [form, setForm] = useState(emptyForm);
  const [busy, setBusy] = useState(false);
  const [stockModal, setStockModal] = useState(null); // {product}
  const [stockQty, setStockQty] = useState("");
  const [stockReason, setStockReason] = useState("");
  const [logsFor, setLogsFor] = useState(null); // product with open log drawer
  const [logs, setLogs] = useState([]);
  const [confirmArchive, setConfirmArchive] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    Promise.all([
      api.get("/admin/inventory", { params: { search, lowStock: lowOnly } }),
      api.get("/products/categories/all"),
    ])
      .then(([inv, cats]) => {
        setData(inv.data);
        setCategories(cats.data.categories);
      })
      .catch((e) => setError(getError(e)))
      .finally(() => setLoading(false));
  };
  useEffect(load, [search, lowOnly]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };
  const openEdit = (p) => {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      category: p.category?._id || p.category,
      images: (p.images || []).join("\n"),
    });
    setShowForm(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const payload = {
      name: form.name,
      description: form.description,
      price: Number(form.price),
      stock: Number(form.stock),
      lowStockThreshold: Number(form.lowStockThreshold),
      category: form.category,
      images: form.images
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    };
    try {
      if (editing) {
        await api.put(`/admin/products/${editing._id}`, payload);
        toast("Product updated");
      } else {
        await api.post("/admin/products", payload);
        toast("Product created");
      }
      setShowForm(false);
      load();
    } catch (err) {
      toast(getError(err), "error");
    } finally {
      setBusy(false);
    }
  };

  const archive = async () => {
    setBusy(true);
    try {
      await api.delete(`/admin/products/${confirmArchive._id}`);
      toast("Product archived");
      setConfirmArchive(null);
      load();
    } catch (err) {
      toast(getError(err), "error");
    } finally {
      setBusy(false);
    }
  };

  const saveStock = async () => {
    setBusy(true);
    try {
      await api.patch(`/admin/inventory/${stockModal._id}`, {
        quantityChanged: Number(stockQty),
        reason: stockReason,
      });
      toast("Stock updated");
      setStockModal(null);
      setStockQty("");
      setStockReason("");
      load();
    } catch (err) {
      toast(getError(err), "error");
    } finally {
      setBusy(false);
    }
  };

  const openLogs = async (p) => {
    setLogsFor(p);
    try {
      const r = await api.get(`/admin/inventory/${p._id}/logs`);
      setLogs(r.data.logs);
    } catch (err) {
      toast(getError(err), "error");
    }
  };

  if (loading && !data) return <Spinner />;
  if (error && !data) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-brand-900">
            Inventory
          </h1>
          <p className="text-sm text-brand-400">{data.total} product(s)</p>
        </div>
        <div className="flex gap-2">
          <input
            className="input sm:w-56"
            placeholder="Search inventory…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <label className="flex items-center gap-2 rounded-lg border border-brand-200 bg-white px-3 text-sm text-brand-700">
            <input
              type="checkbox"
              checked={lowOnly}
              onChange={(e) => setLowOnly(e.target.checked)}
            />{" "}
            Low stock
          </label>
          <button className="btn-primary" onClick={openCreate}>
            + Add product
          </button>
        </div>
      </div>

      {data.products.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No products"
            description="Add your first product to start selling."
          />
        </div>
      ) : (
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b border-brand-100 text-left text-xs uppercase text-brand-400">
              <tr>
                <th className="px-4 py-3">Product</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Stock / Avail.</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-brand-100">
              {data.products.map((p) => (
                <tr key={p._id} className="hover:bg-brand-50/60">
                  <td className="px-4 py-3">
                    <span className="font-medium text-brand-900">{p.name}</span>
                  </td>
                  <td className="px-4 py-3 text-brand-600">
                    {p.category?.name || "—"}
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    ${Number(p.price).toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    {p.stock}{" "}
                    <span className="text-brand-400">
                      / {p.availableStock} avail.
                    </span>
                    {p.isLowStock && (
                      <span className="badge ml-2 bg-amber-100 text-amber-700">
                        Low
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`badge ${p.isActive ? "bg-emerald-100 text-emerald-700" : "bg-brand-100 text-brand-500"}`}
                    >
                      {p.isActive ? "active" : "archived"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-1.5">
                      <button
                        className="rounded-md px-2 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                        onClick={() => openEdit(p)}
                      >
                        Edit
                      </button>
                      <button
                        className="rounded-md px-2 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                        onClick={() => {
                          setStockModal(p);
                          setStockQty("");
                          setStockReason("");
                        }}
                      >
                        Stock
                      </button>
                      <button
                        className="rounded-md px-2 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100"
                        onClick={() => openLogs(p)}
                      >
                        Logs
                      </button>
                      {p.isActive && (
                        <button
                          className="rounded-md px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                          onClick={() => setConfirmArchive(p)}
                        >
                          Archive
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / edit form */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/40 p-4">
          <form
            onSubmit={save}
            className="card max-h-[90vh] w-full max-w-lg overflow-y-auto p-6"
          >
            <h3 className="text-lg font-semibold text-brand-900">
              {editing ? "Edit product" : "New product"}
            </h3>
            <div className="mt-4 space-y-3">
              <div>
                <label className="label">Name</label>
                <input
                  required
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Description</label>
                <textarea
                  className="input h-20 resize-none"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="label">Price ($)</label>
                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    className="input"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">Stock</label>
                  <input
                    required
                    type="number"
                    min="0"
                    className="input"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="label">Low-stock at</label>
                  <input
                    type="number"
                    min="0"
                    className="input"
                    value={form.lowStockThreshold}
                    onChange={(e) =>
                      setForm({ ...form, lowStockThreshold: e.target.value })
                    }
                  />
                </div>
              </div>
              <div>
                <label className="label">Category</label>
                <select
                  required
                  className="input"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option value="">Select category…</option>
                  {categories.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Image URLs (one per line)</label>
                <textarea
                  className="input h-20 resize-none"
                  value={form.images}
                  onChange={(e) => setForm({ ...form, images: e.target.value })}
                  placeholder="https://…"
                />
              </div>
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="btn-outline"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button className="btn-primary" disabled={busy}>
                {busy ? "Saving…" : editing ? "Save changes" : "Create product"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Stock adjustment */}
      {stockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-950/40 p-4">
          <div className="card w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold text-brand-900">
              Adjust stock — {stockModal.name}
            </h3>
            <p className="mt-1 text-sm text-brand-500">
              Current stock: {stockModal.stock} · reserved:{" "}
              {stockModal.reservedStock}
            </p>
            <label className="label mt-4">
              Change (use negative to deduct)
            </label>
            <input
              type="number"
              className="input"
              value={stockQty}
              onChange={(e) => setStockQty(e.target.value)}
              placeholder="e.g. 10 or -3"
            />
            <label className="label mt-3">Reason</label>
            <input
              className="input"
              value={stockReason}
              onChange={(e) => setStockReason(e.target.value)}
              placeholder="Restock delivery, damage, etc."
            />
            <div className="mt-5 flex justify-end gap-2">
              <button
                className="btn-outline"
                onClick={() => setStockModal(null)}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                disabled={busy || !stockQty || !stockReason}
                onClick={saveStock}
              >
                {busy ? "Saving…" : "Update stock"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Stock logs */}
      {logsFor && (
        <div className="fixed inset-0 z-50 flex justify-end bg-brand-950/40">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-brand-900">
                Stock history — {logsFor.name}
              </h3>
              <button
                onClick={() => setLogsFor(null)}
                className="text-brand-400 hover:text-brand-800"
              >
                ✕
              </button>
            </div>
            {logs.length === 0 ? (
              <p className="mt-6 text-sm text-brand-400">
                No movements recorded yet.
              </p>
            ) : (
              <div className="mt-4 space-y-2">
                {logs.map((l) => (
                  <div
                    key={l._id}
                    className="rounded-lg border border-brand-100 p-3 text-sm"
                  >
                    <div className="flex justify-between">
                      <span className="badge bg-brand-100 text-brand-700">
                        {l.changeType}
                      </span>
                      <span
                        className={
                          l.quantityChanged >= 0
                            ? "font-semibold text-emerald-600"
                            : "font-semibold text-red-600"
                        }
                      >
                        {l.quantityChanged >= 0 ? "+" : ""}
                        {l.quantityChanged}
                      </span>
                    </div>
                    <p className="mt-1 text-brand-600">{l.reason}</p>
                    <p className="text-xs text-brand-400">
                      {l.previousStock} → {l.newStock} ·{" "}
                      {new Date(l.createdAt).toLocaleString()} · by{" "}
                      {l.updatedBy?.name || "system"}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!confirmArchive}
        title="Archive product?"
        message={`"${confirmArchive?.name}" will be hidden from the store. Its history is kept.`}
        confirmLabel="Archive"
        danger
        busy={busy}
        onCancel={() => setConfirmArchive(null)}
        onConfirm={archive}
      />
    </div>
  );
}
