// Lecture des fichiers chiffrés : Google Drive du propriétaire, ou carnet d'exemple servi avec la page.
import { DRIVE_API_KEY } from './config.js';

export const EXAMPLE = 'exemple';
const DRIVE = 'https://www.googleapis.com/drive/v3/files/';

/** Le fichier n'existe plus : lien désactivé ou remplacé par le propriétaire. */
export class RevokedError extends Error {}

/** Google refuse le contenu pour l'instant, alors que la publication existe. */
export class BusyError extends Error {}

// Google bloque par moments les lectures sans compte depuis une même adresse (réseau mobile, par exemple) :
// réponse 403 sans en-têtes CORS, que fetch signale comme une coupure. Quelques essais espacés suffisent souvent.
const RETRY_AFTER_MS = [800, 2000, 4500, 9000];

async function getContent(url) {
  for (const delay of RETRY_AFTER_MS) {
    try {
      return await (await get(url)).arrayBuffer();
    } catch (error) {
      if (error instanceof RevokedError) throw error;
      // Part de hasard : les images refusées ensemble ne repartent pas ensemble.
      await new Promise((resolve) => setTimeout(resolve, delay * (0.75 + Math.random() / 2)));
    }
  }
  try {
    return await (await get(url)).arrayBuffer();
  } catch (error) {
    throw error instanceof RevokedError || !navigator.onLine ? error : new BusyError();
  }
}

async function get(url) {
  const response = await fetch(url, { cache: 'no-store', credentials: 'omit' });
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
      const bytes = await getContent(driveUrl(id, 'alt=media'));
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
  // Navigation privée, stockage plein ou refusé : le carnet se lit sans copies.
  const attempt = async (task) => {
    try {
      return await task();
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
