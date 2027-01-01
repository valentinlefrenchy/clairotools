/**
 * ZEDH — création de Hosted Checkout SumUp en SANDBOX uniquement.
 *
 * Aucun secret de production n'est lu par cette fonction.
 * Pas de stockage/confirmation de commande à ce stade : le site ne doit
 * pas annoncer une commande payée sur la seule base du retour navigateur.
 */
const SUMUP_API = "https://api.sumup.com/v0.1/checkouts";
const SANDBOX_MERCHANT_CODE = "MPDC3V28"; // code affiché pour le sandbox Zedh

const PRICES = {
  A6: { unit: 200, bundleSize: 3, bundlePrice: 500, label: "Carte postale A6" },
  A4: { unit: 1000, bundleSize: 2, bundlePrice: 1700, label: "Affiche A4" },
  A3: { unit: 1600, bundleSize: 2, bundlePrice: 2900, label: "Affiche A3" }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

function priceFor(format, quantity) {
  const item = PRICES[format];
  const bundles = Math.floor(quantity / item.bundleSize);
  const remainder = quantity % item.bundleSize;
  return bundles * item.bundlePrice + remainder * item.unit;
}

export async function onRequestPost({ request, env }) {
  // Garde-fou explicite : aucun fallback vers SUMUP_API_KEY (production).
  const apiKey = env.SUMUP_SANDBOX_API_KEY;
  if (!apiKey) {
    return json({ ok: false, code: "SANDBOX_NOT_CONFIGURED", message: "Le paiement de test n'est pas configuré." }, 503);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, code: "INVALID_JSON", message: "Requête invalide." }, 400);
  }

  if (!body || !Array.isArray(body.items) || body.items.length < 1 || body.items.length > 3) {
    return json({ ok: false, code: "INVALID_ITEMS", message: "Sélection d'articles invalide." }, 400);
  }

  const seen = new Set();
  let totalCents = 0;
  const descriptions = [];

  for (const line of body.items) {
    const format = line?.format;
    const quantity = line?.quantity;
    if (!Object.hasOwn(PRICES, format) || !Number.isInteger(quantity) || quantity < 1 || quantity > 50 || seen.has(format)) {
      return json({ ok: false, code: "INVALID_ITEM", message: "Article ou quantité invalide." }, 400);
    }
    seen.add(format);
    totalCents += priceFor(format, quantity);
    descriptions.push(`${PRICES[format].label} x${quantity}`);
  }

  if (totalCents < 1 || totalCents > 50000) {
    return json({ ok: false, code: "INVALID_TOTAL", message: "Montant du panier invalide." }, 400);
  }

  const siteUrl = new URL(request.url);
  const checkoutReference = `zedh-test-${crypto.randomUUID()}`;
  const payload = {
    checkout_reference: checkoutReference,
    amount: Number((totalCents / 100).toFixed(2)),
    currency: "EUR",
    merchant_code: SANDBOX_MERCHANT_CODE,
    description: `ZEDH TEST — ${descriptions.join(", ")}`.slice(0, 100),
    redirect_url: new URL("/boutique.html?paiement=retour-test", siteUrl.origin).toString(),
    hosted_checkout: { enabled: true }
  };

  let response;
  try {
    response = await fetch(SUMUP_API, {
      method: "POST",
      headers: {
        "authorization": `Bearer ${apiKey}`,
        "content-type": "application/json",
        "accept": "application/json"
      },
      body: JSON.stringify(payload)
    });
  } catch {
    return json({ ok: false, code: "SUMUP_UNREACHABLE", message: "SumUp est momentanément inaccessible." }, 502);
  }

  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    // Ne jamais renvoyer les détails d'authentification ou le corps brut de SumUp au navigateur.
    return json({ ok: false, code: "SUMUP_CHECKOUT_FAILED", upstream_status: response.status, message: "SumUp n'a pas créé le paiement de test." }, 502);
  }

  let hostedUrl;
  try {
    hostedUrl = new URL(result.hosted_checkout_url);
  } catch {
    return json({ ok: false, code: "INVALID_SUMUP_RESPONSE", message: "Réponse SumUp inattendue." }, 502);
  }
  if (hostedUrl.protocol !== "https:" || hostedUrl.hostname !== "checkout.sumup.com") {
    return json({ ok: false, code: "INVALID_SUMUP_URL", message: "Adresse de paiement SumUp invalide." }, 502);
  }

  return json({
    ok: true,
    mode: "sandbox",
    checkout_reference: checkoutReference,
    checkout_id: result.id,
    amount: payload.amount,
    currency: "EUR",
    hosted_checkout_url: hostedUrl.toString(),
    notice: "Paiement de test uniquement. Aucune commande réelle n'est enregistrée."
  }, 201);
}

export async function onRequestGet() {
  return json({ ok: true, service: "zedh-checkout", mode: "sandbox-only", production_payments: false });
}
