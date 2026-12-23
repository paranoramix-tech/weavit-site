const PACKAGE = 'app.weavit.ovh';
export const PLAY_URL = `https://play.google.com/store/apps/details?id=${PACKAGE}`;

const ID = /^[\w-]{4,100}$/;
const KEY = /^[\w-]{43}=?$/;

/**
 * Lit l'invitation après le « # » : le navigateur ne l'envoie pas à l'hébergeur. Nul si le lien est incomplet.
 * Mêmes champs que JoinCode dans weavit-app : t = voyage, o et m = fichiers Drive, k = clé, n = titre.
 */
export function readInvitation(hash) {
  // Certaines messageries copient « &amp; » à la place de « & ».
  const params = new URLSearchParams(hash.replace(/^#/, '').replaceAll('&amp;', '&'));
  const kept = new URLSearchParams();
  for (const [name, rule] of [['o', ID], ['m', ID], ['k', KEY], ['t', ID]]) {
    const value = params.get(name) ?? '';
    if (!rule.test(value)) return null;
    kept.set(name, value);
  }
  const title = (params.get('n') ?? '').trim().slice(0, 200);
  if (title) kept.set('n', title);
  return { title, query: kept.toString() };
}

/** Adresse qui ouvre l'app sur l'invitation ; sans Weavit, le navigateur va sur le Play Store. */
export function appUrl({ query }) {
  return `intent://join?${query}#Intent;scheme=weavit;package=${PACKAGE};` +
    `S.browser_fallback_url=${encodeURIComponent(PLAY_URL)};end`;
}
