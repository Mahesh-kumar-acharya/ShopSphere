export default function RequestSummary({ request }) {
  const total = request.items.reduce((s, i) => s + i.price * i.quantity, 0);
  return (
    <div>
      <div className="divide-y divide-brand-100">
        {request.items.map((i, idx) => (
          <div
            key={idx}
            className="flex items-center justify-between py-2 text-sm"
          >
            <span className="text-brand-800">
              {i.name} <span className="text-brand-400">× {i.quantity}</span>
            </span>
            <span className="font-medium text-brand-900">
              ${(i.price * i.quantity).toFixed(2)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-brand-100 pt-3 text-sm font-semibold">
        <span>Total</span>
        <span>${total.toFixed(2)}</span>
      </div>
    </div>
  );
}
