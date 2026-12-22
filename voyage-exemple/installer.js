import { Drive } from './drive.js';

// Client « Web » du projet Google de Weavit (public). L'adresse du site doit y être une origine JavaScript autorisée.
const CLIENT_ID = '158301585401-6s07s5cvo9g43eed4e1339u0ps2cp672.apps.googleusercontent.com';
const SCOPE = 'https://www.googleapis.com/auth/drive.file';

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
  const [email, response] = await Promise.all([drive.account(), fetch('voyage.json')]);
  if (!response.ok) throw new Error('voyage introuvable sur le site');
  const example = await response.json();
  const [existing] = await tripFiles(drive, example.snapshot.tripId);
  const run = () => install(drive, example, email).catch(failed);
  if (existing) {
    show(`Le voyage d’exemple est déjà dans le Drive de ${email}. Le remettre à zéro annule les changements faits dessus dans l’app.`,
      'Remettre à zéro', run, { other: true });
  } else {
    show(`Compte choisi : ${email}`, 'Ajouter le voyage', run, { other: true });
  }
}

/** `trip.json` du voyage, retrouvé comme le fait l'app (GoogleDriveGateway.listTripFiles). */
async function tripFiles(drive, tripId) {
  const files = await drive.list("appProperties has { key='weavitKind' and value='trip' }", 'id,appProperties');
  return files.filter((f) => f.appProperties?.weavitTripId === tripId);
}

async function install(drive, { snapshot, uploads, stepFolders }, email) {
  const { tripId } = snapshot;
  const trip = snapshot.trip[tripId];
  const total = uploads.length * 3 + 1;
  let done = 0;
  const tick = () => progress(`Envoi vers Google Drive : ${done} fichiers sur ${total}`, done, total);
  tick();

  const root = await drive.folder('root', 'Weavit');
  const tripFolder = await drive.folder(root, `${trip.title} (${tripId.slice(0, 6)})`);

  // Photos déjà envoyées par un passage précédent.
  const sent = new Map();
  for (const file of await drive.list(`appProperties has { key='weavitExample' and value='${tripId}' }`, 'id,appProperties')) {
    sent.set(file.appProperties.weavitExampleFile, file.id);
  }

  const folders = new Map();
  const folder = async (stepId, variant) => {
    const key = `${stepId}/${variant}`;
    if (!folders.has(key)) {
      const step = folders.get(stepId) ?? (await drive.folder(tripFolder, stepFolders[stepId]));
      folders.set(stepId, step);
      folders.set(key, await drive.folder(step, variant));
    }
    return folders.get(key);
  };

  for (const upload of uploads) {
    const media = snapshot.media[upload.media];
    const send = async (variant, path) => {
      const name = `${media.id}/${variant}`;
      if (!sent.has(name)) {
        const response = await fetch(path);
        if (!response.ok) throw new Error(`photo introuvable sur le site (${path})`);
        const metadata = {
          name: fileName(media),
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
    // Photos de 1280 px : la version d'affichage est identique, mais l'app attend un fichier à elle.
    media.cloudDisplayId = await send('display', upload.photo);
    media.cloudThumbId = await send('thumbs', upload.thumb);
  }

  // Daté de maintenant : en cas de conflit, la fusion de l'app garde la version remise à zéro.
  const now = Date.now();
  for (const entities of [snapshot.trip, snapshot.steps, snapshot.stories, snapshot.excursions]) {
    for (const entity of Object.values(entities)) entity.updatedAt = now;
  }
  // En dernier : l'app ne voit jamais un voyage à moitié envoyé.
  const content = JSON.stringify(snapshot);
  const [existing] = await tripFiles(drive, tripId);
  if (existing) {
    await drive.replace(existing.id, content);
  } else {
    await drive.create({
      name: 'trip.json',
      mimeType: 'application/json',
      parents: [tripFolder],
      appProperties: { weavitKind: 'trip', weavitTripId: tripId },
    }, content);
  }
  show(`C’est fait : « ${trip.title} » est dans le Drive de ${email}. Dans l’app, connectez ce compte puis touchez « Synchroniser » dans le profil.`);
}

/** Même forme de nom que l'app : `IMG_20260412_114000_ab12cd.jpg`. */
function fileName(media) {
  const date = new Date(media.takenAt).toLocaleString('sv-SE', { timeZone: 'Europe/Lisbon' });
  return `IMG_${date.replace(/[-:]/g, '').replace(' ', '_')}_${media.id.slice(0, 6)}.jpg`;
}

welcome();
