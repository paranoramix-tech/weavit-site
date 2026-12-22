// Vérifie si un compte a le Premium offert, sans publier la liste.
// L'app envoie en POST l'empreinte lente de son propre compte (voir empreinte.html) et reçoit {"gifted": true|false}.
// La liste est dans le KV Cloudflare lié au projet sous le nom PREMIUM_OFFERT : clé = empreinte, valeur = libellé libre.
const KEY = /^[0-9a-f]{64}$/;

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

export async function onRequestPost({ request, env }) {
  const key = (await request.text()).trim().toLowerCase();
  if (!KEY.test(key)) return json({ error: "empreinte invalide" }, 400);
  if (!env.PREMIUM_OFFERT) return json({ error: "liste indisponible" }, 503);
  return json({ gifted: (await env.PREMIUM_OFFERT.get(key)) !== null }, 200);
}

export function onRequest() {
  return json({ error: "méthode non prise en charge" }, 405);
}
