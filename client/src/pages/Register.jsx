import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getError } from "../services/api";
import { toast } from "../components/common/Toast";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm)
      return setError("Passwords do not match");
    if (form.password.length < 8)
      return setError("Password must be at least 8 characters");
    setBusy(true);
    setError(null);
    try {
      const { confirm, ...data } = form;
      const user = await register(data);
      toast(`Welcome to ShopSphere, ${user.name.split(" ")[0]}!`);
      navigate("/");
    } catch (err) {
      setError(getError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16">
      <div className="card w-full max-w-md p-8">
        <h1 className="font-display text-2xl font-bold text-brand-900">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-brand-500">
          Request products and track your purchase requests.
        </p>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <label className="label">Full name</label>
            <input
              required
              className="input"
              value={form.name}
              onChange={set("name")}
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              required
              className="input"
              value={form.email}
              onChange={set("email")}
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="label">Phone number</label>
            <input
              required
              className="input"
              value={form.phone}
              onChange={set("phone")}
              placeholder="+1 555 000 1234"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                required
                className="input"
                value={form.password}
                onChange={set("password")}
                placeholder="Min. 8 chars"
              />
            </div>
            <div>
              <label className="label">Confirm</label>
              <input
                type="password"
                required
                className="input"
                value={form.confirm}
                onChange={set("confirm")}
                placeholder="Repeat"
              />
            </div>
          </div>
          <button className="btn-primary w-full" disabled={busy}>
            {busy ? "Creating…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-brand-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-brand-700 hover:underline"
          >
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
