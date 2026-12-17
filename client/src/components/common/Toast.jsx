import { useEffect, useState } from "react";

/* Toast notifications — useToast() via a simple pub-sub store */
let listeners = [];
const emit = (t) => listeners.forEach((l) => l(t));

export function toast(message, type = "success") {
  emit({ id: Date.now() + Math.random(), message, type });
}

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const l = (t) => {
      setToasts((prev) => [...prev, t]);
      setTimeout(
        () => setToasts((prev) => prev.filter((x) => x.id !== t.id)),
        4000,
      );
    };
    listeners.push(l);
    return () => {
      listeners = listeners.filter((x) => x !== l);
    };
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50 space-y-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`rounded-lg px-4 py-3 text-sm font-medium shadow-hover text-white animate-[fadeIn_.2s_ease] ${
            t.type === "error"
              ? "bg-red-600"
              : t.type === "info"
                ? "bg-brand-800"
                : "bg-emerald-600"
          }`}
        >
          {t.message}
        </div>
      ))}
    </div>
  );
}
