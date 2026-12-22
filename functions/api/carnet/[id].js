// Relais de secours pour lire un carnet partagé : Google bloque par moments les lectures sans compte venues
// d'une même adresse (réseau mobile). La page ne l'appelle qu'après un refus de Google.
// Le relais ne transmet que des fichiers chiffrés par Weavit ; la clé reste après le # du lien, il ne la reçoit pas.
import { DRIVE_API_KEY } from "../../../carnet/config.js";

const DRIVE = "https://www.googleapis.com/drive/v3/files/";
const ID = /^[\w-]{10,100}$/;
const MAX_BYTES = 10 * 1024 * 1024;
const KEPT_SECONDS = 24 * 60 * 60;
const MAGIC = "WVT1";

function answer(body, status) {
  return new Response(body, {
    status,
    headers: { "Content-Type": "application/octet-stream", "Cache-Control": "no-store", "X-Carnet": "1" },
  });
}

export async function onRequestGet({ request, params, waitUntil }) {
  // Réservé à la page du carnet : pas un relais ouvert vers Drive.
  const site = request.headers.get("Sec-Fetch-Site");
  if (site && site !== "same-origin") return answer(null, 403);
  if (!ID.test(params.id)) return answer(null, 400);

  const { origin } = new URL(request.url);
  const read = (query) => fetch(`${DRIVE}${params.id}?${query}&key=${DRIVE_API_KEY}`, {
    headers: { Referer: `${origin}/` },
  });

  // Vérifié à chaque lecture : un lien désactivé est coupé tout de suite, même si une copie est gardée ici.
  const state = await read("fields=version,trashed,size");
  if (state.status === 404) return answer(null, 404);
  if (!state.ok) return answer(null, 503);
  const file = await state.json();
  if (file.trashed) return answer(null, 404);
  if (!(Number(file.size) <= MAX_BYTES)) return answer(null, 403);

  const key = `${origin}/api/carnet/${params.id}?v=${encodeURIComponent(file.version)}`;
  const kept = await caches.default.match(key);
  if (kept) return answer(kept.body, 200);

  const content = await read("alt=media");
  if (content.status === 404) return answer(null, 404);
  if (!content.ok) return answer(null, 503);
  const bytes = await content.arrayBuffer();
  if (new TextDecoder().decode(bytes.slice(0, MAGIC.length)) !== MAGIC) return answer(null, 403);
  waitUntil(caches.default.put(key, new Response(bytes, {
    headers: { "Content-Type": "application/octet-stream", "Cache-Control": `public, s-maxage=${KEPT_SECONDS}` },
  })));
  return answer(bytes, 200);
}
