import { reconcileOrder } from "./_sumup.js";

function json(data, status=200) {
  return new Response(JSON.stringify(data), {status, headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store"}});
}
async function sha256(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map(x=>x.toString(16).padStart(2,"0")).join("");
}

export async function onRequestGet({request,env}) {
  if (!env.ZEDH_ORDERS_DB) return json({ok:false,code:"ORDERS_DB_NOT_CONFIGURED"},503);
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return json({ok:false,code:"INVALID_TOKEN"},400);
  const tokenHash = await sha256(token);
  const order = await env.ZEDH_ORDERS_DB.prepare(
    "SELECT id,public_token_hash,checkout_reference,sumup_checkout_id,amount_cents,currency,status,created_at,paid_at FROM orders WHERE public_token_hash=?"
  ).bind(tokenHash).first();
  if (!order) return json({ok:false,code:"ORDER_NOT_FOUND"},404);
  if (order.sumup_checkout_id && order.status !== "paid") {
    try { await reconcileOrder(env.ZEDH_ORDERS_DB, order.sumup_checkout_id, env); }
    catch { return json({ok:false,code:"PAYMENT_CHECK_PENDING",message:"Vérification du paiement en cours."},202); }
  }
  const fresh = await env.ZEDH_ORDERS_DB.prepare(
    "SELECT id,checkout_reference,amount_cents,currency,status,created_at,paid_at FROM orders WHERE id=?"
  ).bind(order.id).first();
  return json({ok:true,order:{number:fresh.checkout_reference,amount:(fresh.amount_cents/100).toFixed(2),currency:fresh.currency,status:fresh.status,created_at:fresh.created_at,paid_at:fresh.paid_at}});
}
