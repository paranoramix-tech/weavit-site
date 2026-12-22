const FR = {
  loading: 'Ouverture du carnet…',
  revokedTitle: "Ce carnet n'est plus partagé",
  revoked: "La personne qui vous l'a envoyé a désactivé ou remplacé le lien. Demandez-lui le nouveau.",
  invalidTitle: 'Ce lien est incomplet',
  invalid: "Il a peut-être été coupé en le copiant. Ouvrez-le depuis le message d'origine, ou demandez qu'on vous le renvoie.",
  networkTitle: "Le carnet n'a pas pu être chargé",
  network: 'Vérifiez votre connexion, puis réessayez.',
  retry: 'Réessayer',
  untitled: 'Voyage sans titre',
  step: (n) => `Étape ${n}`,
  steps: (n) => `${n} étape${n > 1 ? 's' : ''}`,
  days: (n) => `${n} jour${n > 1 ? 's' : ''}`,
  photos: (n) => `${n} photo${n > 1 ? 's' : ''}`,
  live: 'Voyage en cours',
  pending: (n) => (n > 1 ? `${n} photos sont encore en cours d'envoi. Rechargez la page dans quelques minutes.` : "Une photo est encore en cours d'envoi. Rechargez la page dans quelques minutes."),
  approx: 'Carte du voyage',
  seeStep: (n, name) => `Aller à l'étape ${n}, ${name}`,
  read: 'Lire le récit',
  more: 'Autres moments',
  photo: (i, n) => `Photo ${i} sur ${n}`,
  video: 'Vidéo',
  videoNote: 'Seule une image de cette vidéo est partagée.',
  photoFailed: 'Photo indisponible',
  close: 'Fermer', previous: 'Précédente', next: 'Suivante',
  openApp: 'Ouvrir dans Weavit', create: 'Créer mon carnet',
  footer: 'Raconté avec Weavit, le carnet de voyage.',
  privacy: 'Confidentialité',
  privacyUrl: '../confidentialite.html',
  zoomHint: 'Utilisez deux doigts pour déplacer la carte', wheelHint: 'Ctrl + molette pour zoomer',
  modes: { FOOT: 'À pied', BIKE: 'À vélo', PUBLIC_TRANSPORT: 'En transports en commun', TRAIN: 'En train', CAR: 'En voiture', PLANE: 'En avion', BOAT: 'En bateau' },
  activities: { VISIT: 'Visite', HIKE: 'Randonnée', BEACH: 'Plage', FOOD: 'Repas', SPORT: 'Sport', SHOW: 'Spectacle', SHOPPING: 'Shopping', OTHER: 'Sortie' },
};
const EN = {
  loading: 'Opening the journal…',
  revokedTitle: 'This journal is no longer shared',
  revoked: 'The person who sent it has turned off or replaced the link. Ask them for the new one.',
  invalidTitle: 'This link is incomplete',
  invalid: 'It may have been cut off when copied. Open it from the original message, or ask for it again.',
  networkTitle: "The journal couldn't be loaded",
  network: 'Check your connection, then try again.',
  retry: 'Try again',
  untitled: 'Untitled trip',
  step: (n) => `Step ${n}`,
  steps: (n) => `${n} step${n > 1 ? 's' : ''}`,
  days: (n) => `${n} day${n > 1 ? 's' : ''}`,
  photos: (n) => `${n} photo${n > 1 ? 's' : ''}`,
  live: 'Trip in progress',
  pending: (n) => (n > 1 ? `${n} photos are still being uploaded. Reload the page in a few minutes.` : 'One photo is still being uploaded. Reload the page in a few minutes.'),
  approx: 'Trip map',
  seeStep: (n, name) => `Go to step ${n}, ${name}`,
  read: 'Read the story',
  more: 'Other moments',
  photo: (i, n) => `Photo ${i} of ${n}`,
  video: 'Video',
  videoNote: 'Only a still from this video is shared.',
  photoFailed: 'Photo unavailable',
  close: 'Close', previous: 'Previous', next: 'Next',
  openApp: 'Open in Weavit', create: 'Start my journal',
  footer: 'Told with Weavit, the travel journal.',
  privacy: 'Privacy',
  privacyUrl: '../en/privacy.html',
  zoomHint: 'Use two fingers to move the map', wheelHint: 'Ctrl + scroll to zoom',
  modes: { FOOT: 'On foot', BIKE: 'By bike', PUBLIC_TRANSPORT: 'By public transport', TRAIN: 'By train', CAR: 'By car', PLANE: 'By plane', BOAT: 'By boat' },
  activities: { VISIT: 'Visit', HIKE: 'Hike', BEACH: 'Beach', FOOD: 'Meal', SPORT: 'Sport', SHOW: 'Show', SHOPPING: 'Shopping', OTHER: 'Outing' },
};

export const lang = navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
export const T = lang === 'fr' ? FR : EN;

const day = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', timeZone: 'UTC' });
const dayYear = new Intl.DateTimeFormat(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const utc = (iso) => new Date(`${iso}T00:00:00Z`);

export function dates(start, end, withYear) {
  if (!start) return '';
  const format = withYear ? dayYear : day;
  return end && end !== start ? format.formatRange(utc(start), utc(end)) : format.format(utc(start));
}
export const dayCount = (start, end) => (start && end ? Math.round((utc(end) - utc(start)) / 864e5) + 1 : 0);
