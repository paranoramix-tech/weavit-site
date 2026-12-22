// Lecture des fichiers chiffrés : Google Drive du propriétaire, ou carnet d'exemple servi avec la page.
import { DRIVE_API_KEY } from './config.js';

export const EXAMPLE = 'exemple';
const DRIVE = 'https://www.googleapis.com/drive/v3/files/';

/** Le fichier n'existe plus : lien désactivé ou remplacé par le propriétaire. */
export class RevokedError extends Error {}

/** Google refuse le contenu pour l'instant, alors que la publication existe. */
export class BusyError extends Error {}

const TIMEOUT_MS = 30000;
// Plus court quand le relais peut prendre la suite.
const FIRST_TIMEOUT_MS = 12000;
const STORE_TIMEOUT_MS = 2000;
const RETRY_AFTER_MS = [0, 1500, 4000];
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Google bloque par moments les lectures sans compte depuis une même adresse (réseau mobile, par exemple) :
// réponse 403 sans en-têtes CORS, que fetch signale comme une coupure. Après un premier refus, le reste du
// carnet passe par le relais du site (functions/api/carnet), qui ne voit que du contenu chiffré.
let refused = false;

async function getContent(id) {
  if (!refused) {
    try {
      return await (await get(driveUrl(id, 'alt=media'), FIRST_TIMEOUT_MS)).arrayBuffer();
    } catch (error) {
      if (error instanceof RevokedError || !navigator.onLine) throw error;
      refused = true;
    }
  }
  for (const delay of RETRY_AFTER_MS) {
    // Part de hasard : les images refusées ensemble ne repartent pas ensemble.
    await pause(delay * (0.75 + Math.random() / 2));
    try {
      const response = await get(`../api/carnet/${encodeURIComponent(id)}`);
      if (response.headers.get('X-Carnet')) return await response.arrayBuffer();
    } catch (error) {
      if (error instanceof RevokedError) throw error;
    }
  }
  // Relais en panne ou quota du jour atteint : dernier essai chez Google.
  refused = false;
  try {
    return await (await get(driveUrl(id, 'alt=media'))).arrayBuffer();
  } catch (error) {
    throw error instanceof RevokedError || !navigator.onLine ? error : new BusyError();
  }
}

async function get(url, timeout = TIMEOUT_MS) {
  const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(timeout) });
  if (response.status === 404) throw new RevokedError();
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response;
}

const driveUrl = (id, query) => `${DRIVE}${encodeURIComponent(id)}?${query}&key=${DRIVE_API_KEY}`;

export function openSource(feedId) {
  if (feedId === EXAMPLE) {
    const read = async (id) => (await get(`exemple/${encodeURIComponent(id)}.bin`)).arrayBuffer();
    return { version: async () => '1', read };
  }
  const store = openStore(feedId);
  return {
    /** Version de la publication ; lève RevokedError si elle a été supprimée. */
    async version() {
      try {
        const file = await (await get(driveUrl(feedId, 'fields=version,trashed'))).json();
        if (file.trashed) throw new RevokedError();
        return file.version;
      } catch (error) {
        if (error instanceof RevokedError) await store.clear();
        throw error;
      }
    },
    /** Contenu chiffré ; [version] est donnée pour la publication, seul fichier dont le contenu change. */
    async read(id, version = '') {
      const kept = await store.get(id, version);
      if (kept) return kept;
      const bytes = await getContent(id);
      await store.put(id, version, bytes);
      return bytes;
    },
  };
}

/**
 * Copies gardées dans le navigateur du lecteur, toujours chiffrées : rouvrir un carnet ne relit pas toutes ses
 * photos chez Google. La publication est vérifiée avant chaque affichage ; un lien désactivé vide ses copies.
 */
function openStore(feedId) {
  const name = `carnet-${feedId}`;
  const url = (id, version) => `${location.origin}/carnet/copie/${encodeURIComponent(id)}?v=${encodeURIComponent(version)}`;
  // Navigation privée, stockage plein, refusé ou muet : le carnet se lit sans copies.
  let mute = false;
  const attempt = async (task) => {
    if (mute) return undefined;
    try {
      const late = Symbol('trop long');
      const result = await Promise.race([task(), pause(STORE_TIMEOUT_MS).then(() => late)]);
      if (result !== late) return result;
      mute = true;
      return undefined;
    } catch {
      return undefined;
    }
  };
  return {
    get: (id, version) => attempt(async () => {
      const found = await (await caches.open(name)).match(url(id, version));
      return found?.arrayBuffer();
    }),
    put: (id, version, bytes) => attempt(async () => {
      const cache = await caches.open(name);
      // Une seule version de la publication est utile.
      if (version) await cache.delete(url(id, ''), { ignoreSearch: true });
      await cache.put(url(id, version), new Response(bytes));
    }),
    clear: () => attempt(() => caches.delete(name)),
  };
}
