import { reconcileOrder } from "./_sumup.js";

export async function onRequestPost({request,env}) {
  if (!env.ZEDH_ORDERS_DB) return new Response(null,{status:503});
  let event;
  try { event = await request.json(); } catch { return new Response(null,{status:400}); }
  const checkoutId = event?.id;
  const eventType = String(event?.event_type || "CHECKOUT_STATUS_CHANGED").slice(0,80);
  if (typeof checkoutId !== "string" || !/^[A-Za-z0-9-]{8,80}$/.test(checkoutId)) return new Response(null,{status:400});
  const eventKey = String(event?.event_id || `${eventType}:${checkoutId}`).slice(0,160);
  const now = new Date().toISOString();
  try {
    await env.ZEDH_ORDERS_DB.prepare(
      "INSERT OR IGNORE INTO payment_events(event_key,checkout_id,event_type,received_at) VALUES(?,?,?,?)"
    ).bind(eventKey,checkoutId,eventType,now).run();
    const eventRow = await env.ZEDH_ORDERS_DB.prepare(
      "SELECT processed_at FROM payment_events WHERE event_key=?"
    ).bind(eventKey).first();
    // A previous attempt may have stored the event but failed during the SumUp API lookup.
    // Retry processing until a result is durably recorded.
    if (!eventRow?.processed_at) {
      const result = await reconcileOrder(env.ZEDH_ORDERS_DB,checkoutId,env);
      await env.ZEDH_ORDERS_DB.prepare(
        "UPDATE payment_events SET processed_at=?,result=? WHERE event_key=? AND processed_at IS NULL"
      ).bind(new Date().toISOString(),result.status || (result.found?"checked":"unmatched"),eventKey).run();
    }
    return new Response(null,{status:204});
  } catch {
    return new Response(null,{status:503});
  }
}
