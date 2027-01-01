/**
 * ZEDH — garde-fou de paiement SumUp.
 *
 * Ce endpoint reste volontairement fermé tant que l'intégration SumUp
 * n'a pas été finalisée et testée en sandbox. Ne jamais placer la clé API
 * SumUp dans le navigateur.
 */
export async function onRequestPost() {
  return new Response(JSON.stringify({
    ok: false,
    code: "PAYMENTS_NOT_CONFIGURED",
    message: "Le paiement en ligne ZEDH n'est pas encore ouvert."
  }), {
    status: 503,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}

export async function onRequestGet() {
  return new Response(JSON.stringify({
    ok: true,
    service: "zedh-checkout",
    mode: "disabled"
  }), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store"
    }
  });
}
