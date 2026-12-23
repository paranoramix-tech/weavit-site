import { Drive } from './drive.js';

// Client « Web » du projet Google de Weavit (public). L'adresse du site doit y être une origine JavaScript autorisée.
const CLIENT_ID = '158301585401-6s07s5cvo9g43eed4e1339u0ps2cp672.apps.googleusercontent.com';
const SCOPE = 'https://www.googleapis.com/auth/drive.file';


// Voyages proposés : `voyages/<slug>.json`, fabriqués par outils/voyage_exemple.py.
const TRIPS = [
  { slug: 'lisbonne', cover: '16', title: 'Lisbonne et la côte', detail: '12 au 19 avril 2026, en français' },
  { slug: 'thailande', cover: 'longtail', title: 'Thailand, north to south', detail: '3 au 12 février 2026, en anglais' },
  { slug: 'ouest-americain', cover: 'buttes', title: 'Red rock road trip', detail: '5 au 15 septembre 2026, en anglais' },
  { slug: 'reunion', cover: 'cilaos', title: 'La Réunion, du volcan au lagon', detail: '10 au 18 octobre 2026, en français' },
  { slug: 'australie', cover: 'apotres-3', title: 'Australie, de Sydney aux Grampians', detail: '7 au 22 mars 2026, en français, 110 photos' },
];

const $ = (id) => document.getElementById(id);

function show(message, action, onAction, { other = false } = {}) {
  $('message').textContent = message;
  $('bar').hidden = true;
  $('action').hidden = !action;
  $('action').textContent = action ?? '';
  $('action').onclick = onAction ?? null;
  $('other').hidden = !other;
  $('other').onclick = signIn;
}

function progress(message, done, total) {
  show(message);
  $('bar').hidden = false;
  $('bar').max = total;
  $('bar').value = done;
}

function welcome() {
  show('Connectez le compte Google qui recevra le voyage : le même que dans l’app.', 'Se connecter à Google', signIn);
}

function signIn() {
  if (!globalThis.google?.accounts?.oauth2) {
    show('La connexion Google n’a pas pu se charger. Vérifiez le réseau ou le bloqueur de publicités.', 'Recharger', () => location.reload());
    return;
  }
  google.accounts.oauth2.initTokenClient({
    client_id: CLIENT_ID,
    scope: SCOPE,
    prompt: 'select_account',
    callback: (answer) => {
      if (!answer.access_token || !google.accounts.oauth2.hasGrantedAllScopes(answer, SCOPE)) {
        show('L’accès à Google Drive n’a pas été accordé : la case correspondante doit être cochée.', 'Réessayer', signIn);
        return;
      }
      confirmAccount(new Drive(answer.access_token)).catch(failed);
    },
    error_callback: () => show('La fenêtre Google s’est fermée avant la fin.', 'Réessayer', signIn),
  }).requestAccessToken();
}

function failed(error) {
  console.error(error);
  show(`L’ajout s’est arrêté : ${error.message}. Recommencer reprend où c’en était.`, 'Recommencer', signIn);
}

async function confirmAccount(drive) {
  progress('Lecture du dossier Weavit…', 0, 1);
  const [email, files, ...examples] = await Promise.all([drive.account(), tripFiles(drive), ...TRIPS.map(load)]);
  TRIPS.forEach((trip, i) => {
    trip.example = examples[i];
    trip.installed = files.has(trip.example.snapshot.tripId);
    trip.box.checked = !trip.installed;
    trip.note.textContent = trip.installed ? 'Déjà dans ce Drive : cochez pour le remettre à zéro' : trip.detail;
  });
  const choose = () => {
    const chosen = TRIPS.filter((trip) => trip.box.checked);
    const reset = chosen.some((trip) => trip.installed)
      ? ' Remettre un voyage à zéro annule les changements faits dessus dans l’app.' : '';
    const action = chosen.length ? `Envoyer ${chosen.length > 1 ? `les ${chosen.length} voyages` : 'le voyage'}` : null;
    show(chosen.length ? `Compte choisi : ${email}.${reset}` : `Compte choisi : ${email}. Cochez au moins un voyage.`,
      action, () => installAll(drive, chosen, email).catch(failed), { other: true });
  };
  for (const trip of TRIPS) {
    trip.box.onchange = choose;
    trip.box.disabled = false;
  }
  choose();
}

async function load({ slug }) {
  const response = await fetch(`voyages/${slug}.json`);
  if (!response.ok) throw new Error('voyage introuvable sur le site');
  return response.json();
}

/** `trip.json` déjà présents, par voyage ; cherchés comme le fait l'app (GoogleDriveGateway.listTripFiles). */
async function tripFiles(drive) {
  const files = await drive.list("appProperties has { key='weavitKind' and value='trip' }", 'id,appProperties');
  return new Map(files.map((f) => [f.appProperties?.weavitTripId, f.id]));
}

async function installAll(drive, trips, email) {
  // Garde l'écran allumé : un gros voyage prend plusieurs minutes.
  navigator.wakeLock?.request('screen').catch(() => {});
  for (const trip of TRIPS) trip.box.disabled = true;
  for (const trip of trips) await install(drive, trip.example);
  const names = trips.map((trip) => `« ${trip.title} »`).join(', ');
  show(`C’est fait : ${names} dans le Drive de ${email}. Dans l’app, connectez ce compte puis touchez « Synchroniser » dans le profil.`);
}

async function install(drive, { snapshot, uploads, stepFolders }) {
  const { tripId } = snapshot;
  const trip = snapshot.trip[tripId];
  const total = uploads.length * 3 + 1;
  let done = 0;
  const tick = () => progress(`Envoi de « ${trip.title} » : ${done} fichiers sur ${total}`, done, total);
  tick();

  const root = await drive.folder('root', 'Weavit');
  const tripFolder = await drive.folder(root, `${trip.title} (${tripId.slice(0, 6)})`);

  // Photos déjà envoyées par un passage précédent.
  const sent = new Map();
  for (const file of await drive.list(`appProperties has { key='weavitExample' and value='${tripId}' }`, 'id,appProperties')) {
    sent.set(file.appProperties.weavitExampleFile, file.id);
  }

  const folders = new Map();
  // Garde la promesse, pas le résultat : deux photos envoyées ensemble ne créent pas deux fois le même dossier.
  const once = (key, find) => folders.get(key) ?? folders.set(key, find()).get(key);
  const folder = (stepId, variant) => once(`${stepId}/${variant}`, async () =>
    drive.folder(await once(stepId, () => drive.folder(tripFolder, stepFolders[stepId])), variant));

  const sendPhoto = async (upload) => {
    const media = snapshot.media[upload.media];
    const send = async (variant, path) => {
      const name = `${media.id}/${variant}`;
      if (!sent.has(name)) {
        const response = await fetch(path);
        // Cloudflare renvoie la page d'accueil (200) pour un fichier absent : on vérifie aussi le type.
        const found = response.ok && response.headers.get('Content-Type')?.startsWith('image/');
        if (!found) throw new Error(`photo introuvable sur le site (${path})`);
        const metadata = {
          name: upload.name,
          mimeType: 'image/jpeg',
          parents: [await folder(media.stepId, variant)],
          appProperties: { weavitExample: tripId, weavitExampleFile: name },
        };
        sent.set(name, await drive.create(metadata, await response.blob()));
      }
      done++;
      tick();
      return sent.get(name);
    };
    media.cloudFileId = await send('originals', upload.photo);
    // Photos déjà réduites : la version d'affichage est identique, mais l'app attend un fichier à elle.
    media.cloudDisplayId = await send('display', upload.photo);
    media.cloudThumbId = await send('thumbs', upload.thumb);
  };
  // Quelques photos à la fois. Après une erreur, on laisse finir les envois en cours avant de l'annoncer : sinon leur
  // avancement remplacerait le message et le bouton « Recommencer ».
  const queue = [...uploads];
  let failure;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length && !failure) await sendPhoto(queue.shift()).catch((error) => { failure ??= error; });
  }));
  if (failure) throw failure;


  // Daté de maintenant : en cas de conflit, la fusion de l'app garde la version remise à zéro.
  const now = Date.now();
  for (const entities of [snapshot.trip, snapshot.steps, snapshot.stories, snapshot.excursions]) {
    for (const entity of Object.values(entities)) entity.updatedAt = now;
  }
  // En dernier : l'app ne voit jamais un voyage à moitié envoyé.
  const content = JSON.stringify(snapshot);
  const existing = (await tripFiles(drive)).get(tripId);
  if (existing) {
    await drive.replace(existing, content);
  } else {
    await drive.create({
      name: 'trip.json',
      mimeType: 'application/json',
      parents: [tripFolder],
      appProperties: { weavitKind: 'trip', weavitTripId: tripId },
    }, content);
  }
}

for (const trip of TRIPS) {
  const row = document.createElement('li');
  row.innerHTML = '<label><input type="checkbox" checked disabled><img alt=""><span><strong></strong><small></small></span></label>';
  row.querySelector('img').src = `photos/${trip.slug}/${trip.cover}-min.jpg`;
  row.querySelector('strong').textContent = trip.title;
  trip.box = row.querySelector('input');
  trip.note = row.querySelector('small');
  trip.note.textContent = trip.detail;
  $('trips').append(row);
}
welcome();
