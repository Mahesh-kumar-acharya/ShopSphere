export default function About() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="font-display text-4xl font-bold text-brand-900">
        About ShopSphere
      </h1>
      <p className="mt-6 text-brand-600 leading-relaxed">
        ShopSphere is a personally-run business with a curated online catalogue.
        We believe buying premium products should feel personal — so instead of
        checkout forms and payment gateways, you simply{" "}
        <strong>request to buy</strong>, and we reach out to you directly.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {[
          [
            "🎯",
            "Curated",
            "Every product in our catalogue is hand-picked and quality checked.",
          ],
          [
            "📞",
            "Personal service",
            "A real person confirms availability and contacts you by email or WhatsApp.",
          ],
          [
            "🔒",
            "No online payment",
            "You pay only when your order is finalized with us, personally.",
          ],
        ].map(([icon, t, d]) => (
          <div key={t} className="card p-6">
            <div className="text-2xl">{icon}</div>
            <h3 className="mt-3 font-semibold text-brand-900">{t}</h3>
            <p className="mt-1 text-sm text-brand-500">{d}</p>
          </div>
        ))}
      </div>

      <div className="card mt-10 p-6">
        <h2 className="font-display text-xl font-bold text-brand-900">
          Contact us
        </h2>
        <p className="mt-2 text-sm text-brand-600">
          Have a question about a product or an existing request? Reach us at{" "}
          <a
            className="font-semibold text-brand-700 hover:underline"
            href="mailto:owner@shopsphere.com"
          >
            owner@shopsphere.com
          </a>{" "}
          or send us a WhatsApp message — we usually reply within a few hours.
        </p>
      </div>
    </div>
  );
}
