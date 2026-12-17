const nodemailer = require("nodemailer");

/* Email service — sends via SMTP (nodemailer) or Resend HTTP API.
   Fire-and-forget wrapper: failures are logged, never thrown into request flow. */

function buildTransport() {
  if (process.env.EMAIL_API_KEY) {
    // Resend SMTP relay
    return nodemailer.createTransport({
      host: "smtp.resend.com",
      port: 465,
      secure: true,
      auth: { user: "resend", pass: process.env.EMAIL_API_KEY },
    });
  }
  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: String(process.env.SMTP_SECURE) === "true",
      auth: process.env.SMTP_USER
        ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        : undefined,
    });
  }
  return null;
}

async function sendMail({ to, subject, html }) {
  const from = process.env.EMAIL_FROM || "ShopSphere <onboarding@resend.dev>";
  const transport = buildTransport();
  if (!transport) {
    console.warn(
      "[email] No email transport configured — skipping send:",
      subject,
    );
    return { skipped: true };
  }
  try {
    const info = await transport.sendMail({ from, to, subject, html });
    console.log(`[email] Sent "${subject}" to ${to}`);
    return info;
  } catch (err) {
    console.error("[email] FAILED to send:", subject, "→", err.message);
    return { error: err.message };
  }
}

function requestTable(items) {
  const rows = items
    .map(
      (i) =>
        `<tr><td>${i.name}</td><td style="text-align:center">${i.quantity}</td><td>$${i.price.toFixed(2)}</td><td>$${(i.price * i.quantity).toFixed(2)}</td></tr>`,
    )
    .join("");
  return `<table border="1" cellpadding="6" cellspacing="0" style="border-collapse:collapse">
    <tr><th>Product</th><th>Qty</th><th>Price</th><th>Subtotal</th></tr>${rows}</table>`;
}

function notifyOwnerNewRequest(request, customer) {
  const total = request.items.reduce((s, i) => s + i.price * i.quantity, 0);
  return sendMail({
    to: process.env.OWNER_EMAIL,
    subject: `New Purchase Request ${request.requestId} from ${customer.name}`,
    html: `
      <h2>New purchase request ${request.requestId}</h2>
      <p><b>Name:</b> ${customer.name}<br/>
         <b>Email:</b> ${customer.email}<br/>
         <b>Phone:</b> ${customer.phone}</p>
      ${requestTable(request.items)}
      <p><b>Estimated total:</b> $${total.toFixed(2)}</p>
      ${request.message ? `<p><b>Customer message:</b> ${request.message}</p>` : ""}
      <p>Contact the customer by email or WhatsApp to finalize.</p>`,
  });
}

function notifyCustomerRequestReceived(request) {
  return sendMail({
    to: request.customerDetails.email,
    subject: `We received your request ${request.requestId} — ShopSphere`,
    html: `<h2>Thank you for your request!</h2>
      <p>We received your purchase request <b>${request.requestId}</b> and will contact you shortly at ${request.customerDetails.phone}.</p>
      ${requestTable(request.items)}`,
  });
}

module.exports = {
  sendMail,
  notifyOwnerNewRequest,
  notifyCustomerRequestReceived,
};
