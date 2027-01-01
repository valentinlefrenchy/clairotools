// ZEDH — endpoint de préparation du paiement SumUp.
// Sécurité par défaut : aucun appel à SumUp tant que le mode sandbox n'est pas activé.
export async function onRequestPost({ request, env }) {
  const origin = request.headers.get("Origin");
  const allowedOrigin = env.SITE_ORIGIN;
  if (!allowedOrigin || origin !== allowedOrigin) return json({ error: "ORIGIN_NOT_ALLOWED" }, 403);
  if (env.SUMUP_ENVIRONMENT !== "sandbox" || env.SUMUP_CHECKOUT_ENABLED !== "true") {
    return json({ error: "PAYMENTS_NOT_CONFIGURED" }, 503);
  }
  if (!env.SUMUP_API_KEY || !env.SUMUP_MERCHANT_CODE) {
    return json({ error: "SUMUP_SANDBOX_SECRETS_MISSING" }, 503);
  }
  // Verrou conservé jusqu'à validation des champs exacts du checkout,
  // du retour de paiement et de la politique de commande.
  return json({ error: "CHECKOUT_IMPLEMENTATION_PENDING_VALIDATION" }, 503);
}
function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "Vary": "Origin" }
  });
}
