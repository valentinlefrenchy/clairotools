const API = "https://api.sumup.com/v0.1/checkouts";
const MERCHANT = "MPDC3V28";

export async function fetchVerifiedCheckout(checkoutId, env) {
  if (!env.SUMUP_SANDBOX_API_KEY) throw new Error("PAYMENT_PROVIDER_NOT_CONFIGURED");
  if (typeof checkoutId !== "string" || !/^[A-Za-z0-9-]{8,80}$/.test(checkoutId)) {
    throw new Error("INVALID_CHECKOUT_ID");
  }
  const response = await fetch(`${API}/${encodeURIComponent(checkoutId)}`, {
    headers: { authorization: `Bearer ${env.SUMUP_SANDBOX_API_KEY}`, accept: "application/json" }
  });
  if (!response.ok) throw new Error("SUMUP_LOOKUP_FAILED");
  return response.json();
}

export function matchCheckout(checkout, order) {
  const cents = Math.round(Number(checkout.amount) * 100);
  return checkout.id === order.sumup_checkout_id
    && checkout.checkout_reference === order.checkout_reference
    && checkout.merchant_code === MERCHANT
    && checkout.currency === "EUR"
    && cents === order.amount_cents;
}

export async function reconcileOrder(db, checkoutId, env) {
  const order = await db.prepare(
    "SELECT * FROM orders WHERE sumup_checkout_id = ?"
  ).bind(checkoutId).first();
  if (!order) return { found: false };
  const checkout = await fetchVerifiedCheckout(checkoutId, env);
  if (!matchCheckout(checkout, order)) {
    await db.prepare("UPDATE orders SET status='review', sumup_status=?, updated_at=? WHERE id=? AND status!='paid'")
      .bind(String(checkout.status || "UNKNOWN"), new Date().toISOString(), order.id).run();
    return { found: true, status: "review" };
  }
  const providerStatus = String(checkout.status || "UNKNOWN").toUpperCase();
  let next = "pending";
  if (providerStatus === "PAID") next = "paid";
  else if (providerStatus === "FAILED") next = "failed";
  else if (providerStatus === "EXPIRED") next = "expired";
  // A checkout is never marked paid from a browser parameter or webhook body alone.
  await db.prepare(`UPDATE orders
    SET status=CASE WHEN status='paid' THEN 'paid' ELSE ? END,
        sumup_status=?, paid_at=CASE WHEN ?='paid' THEN COALESCE(paid_at, ?) ELSE paid_at END,
        updated_at=? WHERE id=?`)
    .bind(next, providerStatus, next, new Date().toISOString(), new Date().toISOString(), order.id).run();
  return { found: true, status: next };
}
