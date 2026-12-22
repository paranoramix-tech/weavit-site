// Déchiffrement des fichiers publiés par l'app (voir TripCipher dans weavit-app).
// Format : « WVT1 » | nonce 12 octets | texte chiffré + tag 16 octets. AES-256-GCM, id du voyage authentifié.

const MAGIC = [0x57, 0x56, 0x54, 0x31];
const NONCE_BYTES = 12;

/** Lit `#t=<voyage>&o=<publication>&k=<clé>` ; nul si le lien est incomplet. */
export function parseLink(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const [tripId, feedId, key] = ['t', 'o', 'k'].map((name) => params.get(name));
  if (!tripId || !feedId || !key) return null;
  if (!/^[\w-]+$/.test(feedId) || !/^[\w-]{43}$/.test(key)) return null;
  return { tripId, feedId, key };
}

export async function importKey(key) {
  const text = atob(key.replaceAll('-', '+').replaceAll('_', '/') + '=');
  const bytes = Uint8Array.from(text, (c) => c.charCodeAt(0));
  return crypto.subtle.importKey('raw', bytes, 'AES-GCM', false, ['decrypt']);
}

export async function decrypt(cryptoKey, tripId, buffer) {
  const data = new Uint8Array(buffer);
  if (data.length < MAGIC.length + NONCE_BYTES + 16 || MAGIC.some((b, i) => data[i] !== b)) {
    throw new Error('Format inconnu');
  }
  return crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: data.subarray(MAGIC.length, MAGIC.length + NONCE_BYTES),
      additionalData: new TextEncoder().encode(tripId),
    },
    cryptoKey,
    data.subarray(MAGIC.length + NONCE_BYTES),
  );
}
