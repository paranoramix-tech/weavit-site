import { parseLink, importKey, decrypt } from './crypto.js';
import { openSource, RevokedError, BusyError, EXAMPLE } from './source.js';
import { readTrip, placeName } from './trip.js';
import { splitMoments } from './moments.js';
import { PLAY_URL } from './config.js';
import { T, lang, dates, dayCount } from './texts.js';
import { showMap } from './map.js';

const app = document.getElementById('app');
const CHECK_EVERY_MS = 5 * 60 * 1000;
const CITED_PHOTOS = 4; // Comme dans l'app (PhotoHighlights.MAX_EXCURSION_PHOTOS).
document.documentElement.lang = lang;

let session = null;

/** Crée un élément ; le contenu du carnet passe toujours par du texte, jamais par du HTML. */
function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat().filter((c) => c != null && c !== false && c !== ''));
  return el;
}

// --- Ouverture du lien ---

async function start() {
  session?.end();
  const link = parseLink(location.hash);
  if (!link) return showNotice(T.invalidTitle, T.invalid);
  app.replaceChildren(h('p', { class: 'notice loading' }, T.loading));
  const current = (session = newSession(link));
  try {
    current.key = await importKey(link.key);
    await current.load();
    if (session === current) current.watch();
  } catch (error) {
    if (session === current) current.fail(error);
  }
}

function newSession(link) {
  const source = openSource(link.feedId);
  const urls = new Map();
  let timer;
  let version;
  let map;

  const self = {
    link,
    key: null,

    async load() {
      const latest = await source.version();
      if (latest === version) return;
      const text = new TextDecoder().decode(await decrypt(self.key, link.tripId, await source.read(link.feedId, latest)));
      if (session !== self) return;
      version = latest;
      map?.remove();
      const trip = readTrip(JSON.parse(text), link.tripId);
      const scroll = window.scrollY;
      map = renderTrip(trip, self);
      window.scrollTo(0, scroll);
    },

    /** Adresse locale d'une image déchiffrée. */
    image(id) {
      if (!urls.has(id)) {
        const url = queue(async () => {
          const bytes = await decrypt(self.key, link.tripId, await source.read(id));
          return URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
        });
        url.catch(() => urls.delete(id));
        urls.set(id, url);
      }
      return urls.get(id);
    },

    fail(error) {
      if (error instanceof RevokedError) {
        self.end();
        showNotice(T.revokedTitle, T.revoked);
      } else if (!version) {
        // Clé fausse ou contenu illisible : réessayer ne servirait à rien.
        const unreadable = error instanceof DOMException || error.message === 'Format inconnu';
        if (unreadable) showNotice(T.invalidTitle, T.invalid);
        else if (error instanceof BusyError) showNotice(T.networkTitle, T.busy, true);
        else showNotice(T.networkTitle, T.network, true);
      }
      // Sinon : le carnet déjà affiché reste lisible pendant une coupure de réseau.
    },

    /** Le lien peut être désactivé pendant la lecture : on vérifie de temps en temps et au retour sur la page. */
    watch() {
      const check = () => {
        if (document.visibilityState === 'visible' && !document.querySelector('dialog[open]')) {
          self.load().catch(self.fail);
        }
      };
      timer = setInterval(check, CHECK_EVERY_MS);
      document.addEventListener('visibilitychange', check);
      self.stopWatching = () => {
        clearInterval(timer);
        document.removeEventListener('visibilitychange', check);
      };
    },

    end() {
      self.stopWatching?.();
      map?.remove();
      document.querySelectorAll('dialog').forEach((d) => d.remove());
      for (const url of urls.values()) url.then(URL.revokeObjectURL, () => {});
      urls.clear();
      if (session === self) session = null;
    },
  };
  return self;
}

// Trois téléchargements à la fois au plus : Google bloque les lectures trop rapprochées.
const waiting = [];
let running = 0;
function queue(task) {
  return new Promise((resolve, reject) => {
    waiting.push(() => task().then(resolve, reject).finally(() => {
      running--;
      next();
    }));
    next();
  });
}
function next() {
  while (running < 3 && waiting.length) {
    running++;
    waiting.shift()();
  }
}

function showNotice(title, text, retry = false) {
  document.title = `${title} · Weavit`;
  app.replaceChildren(h('main', { class: 'notice' },
    h('img', { src: '../logo.svg', alt: 'Weavit', width: 72 }),
    h('h1', {}, title),
    h('p', {}, text),
    retry && h('button', { class: 'button', onclick: start }, T.retry)));
}

// --- Images ---

const lazy = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    lazy.unobserve(entry.target);
    entry.target.load();
  }
}, { rootMargin: '600px' });

function picture(id, alt, s, eager = false) {
  const img = h('img', { alt, decoding: 'async' });
  img.load = () => s.image(id).then(
    (url) => { img.src = url; img.classList.add('ready'); },
    () => { img.alt = T.photoFailed; img.classList.add('failed'); },
  );
  if (eager) img.load();
  else lazy.observe(img);
  return img;
}

const thumb = (m) => m.webThumbId ?? m.webDisplayId;
const large = (m) => m.webDisplayId ?? m.webThumbId;
const ratio = (m) => (m.width > 0 && m.height > 0 ? Math.min(Math.max(m.width / m.height, 0.5), 2.4) : 4 / 3);

/** Photos à leurs proportions, en rangées ; peu de photos = grandes images. En grand, on parcourt [all]. */
function gallery(media, s, all = media) {
  if (!media.length) return null;
  const big = media.length < 4;
  const box = h('div', { class: big ? 'gallery big' : 'gallery' });
  media.forEach((m) => {
    const i = all.indexOf(m);
    const button = h('button', {
      class: 'photo', 'aria-label': m.type === 'VIDEO' ? T.video : T.photo(i + 1, all.length),
      onclick: () => openViewer(all, i, s),
    }, picture(big ? large(m) : thumb(m), '', s), m.type === 'VIDEO' && h('span', { class: 'badge' }, T.video));
    button.style.setProperty('--ratio', ratio(m));
    box.append(button);
  });
  return box;
}

// --- Fenêtres (photo en grand, excursion) et récits ---

/** Ouvre [dialog] ; le bouton Retour du téléphone ferme la dernière fenêtre ouverte au lieu de quitter le carnet. */
function openDialog(dialog) {
  document.body.append(dialog);
  dialog.showModal();
  const depth = document.querySelectorAll('dialog[open]').length;
  history.pushState({ dialog: depth }, '');
  const back = () => {
    if ((history.state?.dialog ?? 0) < depth) dialog.close();
  };
  window.addEventListener('popstate', back);
  dialog.addEventListener('close', () => {
    window.removeEventListener('popstate', back);
    if (history.state?.dialog === depth) history.back();
    dialog.remove();
  });
}

function openViewer(media, index, s) {
  const stage = h('div', { class: 'stage' });
  const count = h('p', { class: 'count' });
  const go = (delta) => {
    const target = index + delta;
    if (target < 0 || target >= media.length) return;
    index = target;
    show();
  };
  const previous = h('button', { class: 'icon previous', 'aria-label': T.previous, onclick: () => go(-1) }, '‹');
  const following = h('button', { class: 'icon next', 'aria-label': T.next, onclick: () => go(1) }, '›');
  const show = () => {
    const m = media[index];
    stage.replaceChildren(picture(large(m), T.photo(index + 1, media.length), s, true));
    count.textContent = [T.photo(index + 1, media.length), m.type === 'VIDEO' && T.videoNote].filter(Boolean).join(' · ');
    previous.disabled = index === 0;
    following.disabled = index === media.length - 1;
    const upcoming = media[index + 1];
    if (upcoming) s.image(large(upcoming)).catch(() => {});
  };
  const dialog = h('dialog', { class: 'viewer', 'aria-label': T.photo(index + 1, media.length) },
    stage, previous, following, count, closeButton());
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(-1);
    if (e.key === 'ArrowRight') go(1);
  });
  let from = null;
  stage.addEventListener('pointerdown', (e) => { from = e.isPrimary ? { x: e.clientX, y: e.clientY } : null; });
  stage.addEventListener('pointerup', (e) => {
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    from = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
    else if (dy > 80) dialog.close();
  });
  show();
  openDialog(dialog);
}

function closeButton() {
  return h('button', { class: 'icon close', 'aria-label': T.close, onclick: (e) => e.currentTarget.closest('dialog').close() }, '×');
}

function openExcursion(e, s) {
  const { title, meta } = excursionLabels(e);
  openDialog(h('dialog', { class: 'sheet outing', 'aria-label': title },
    closeButton(),
    h('article', {},
      h('h2', {}, title, e.planned && h('span', { class: 'tag' }, T.planned)),
      meta && h('p', { class: 'meta' }, meta),
      e.notes && h('p', {}, e.notes),
      gallery(e.media, s))));
}

/** Récit ouvert dans la page. Un titre identique à celui de l'étape n'est pas répété. */
function renderStory(story, stepTitle, trip, s) {
  const media = storyMedia(story, trip);
  const title = story.title || (stepTitle ? '' : T.untitled);
  return h('article', { class: 'story' },
    title && title !== stepTitle && h('h3', { class: 'story-title' }, title),
    (story.blocks ?? []).map((b) => storyBlock(b, media, trip, s)));
}

/** Photos du récit et de ses excursions, dans l'ordre de lecture, pour les parcourir en grand. */
function storyMedia(story, trip) {
  const all = (story.blocks ?? []).flatMap((b) => (b.type === 'excursion'
    ? trip.excursionById.get(b.excursion)?.media ?? []
    : [trip.mediaById.get(b.media)]));
  return [...new Set(all.filter(Boolean))];
}

function storyBlock(b, media, trip, s) {
  switch (b.type) {
    case 'text': return b.text && h('p', {}, b.text);
    case 'heading': return b.text && h('h4', {}, b.text);
    case 'quote': return b.text && h('blockquote', {}, h('p', {}, b.text), b.author && h('cite', {}, b.author));
    case 'bullets': return h(b.ordered ? 'ol' : 'ul', {}, (b.items ?? []).filter(Boolean).map((i) => h('li', {}, i)));
    case 'image':
    case 'video': {
      const m = trip.mediaById.get(b.media);
      if (!m) return null;
      const frame = h('button', {
        class: 'frame', 'aria-label': b.caption || (m.type === 'VIDEO' ? T.video : T.photo(media.indexOf(m) + 1, media.length)),
        onclick: () => openViewer(media, media.indexOf(m), s),
      }, picture(large(m), '', s));
      frame.style.setProperty('--ratio', ratio(m));
      const note = [b.caption, b.type === 'video' && T.videoNote].filter(Boolean).join(' · ');
      return h('figure', {}, frame, note && h('figcaption', {}, note));
    }
    case 'excursion': return storyExcursion(trip.excursionById.get(b.excursion), s);
    case 'location': return h('p', { class: 'place' }, b.name);
    case 'divider': return h('hr');
    default: return null; // Bloc d'une version plus récente de l'app.
  }
}

/** Excursion citée : ses informations, ses notes et quelques photos ; les suivantes se parcourent en grand. */
function storyExcursion(e, s) {
  if (!e) return null;
  const { title, meta } = excursionLabels(e);
  return h('section', { class: 'cited' },
    h('h4', {}, title, e.planned && h('span', { class: 'tag' }, T.planned)),
    meta && h('p', { class: 'meta' }, meta),
    e.notes && h('p', {}, e.notes),
    gallery(e.media.slice(0, CITED_PHOTOS), s, e.media),
    e.media.length > CITED_PHOTOS && h('button', { class: 'more-photos', onclick: () => openExcursion(e, s) },
      T.allPhotos(e.media.length)));
}

// --- Le carnet ---

function renderTrip(trip, s) {
  const title = trip.title || placeName(trip.destination) || T.untitled;
  document.title = `${title} · Weavit`;
  const photoCount = trip.media.filter((m) => m.type !== 'VIDEO').length;
  const start = trip.startDate ?? trip.steps[0]?.startDate;
  const end = trip.endDate ?? trip.steps.at(-1)?.endDate;
  const days = dayCount(start, end) || trip.durationDays;
  const facts = [
    days && T.days(days),
    trip.steps.length && T.steps(trip.steps.length),
    photoCount && T.photos(photoCount),
  ].filter(Boolean);

  const mapBox = h('div', { class: 'map', role: 'region', 'aria-label': T.approx });
  const steps = trip.steps.map((step, i) => renderStep(step, i, trip, s));

  app.replaceChildren(h('div', { class: 'journal' },
    h('header', { class: trip.cover ? 'hero' : 'hero plain' },
      trip.cover && picture(large(trip.cover), '', s, true),
      h('div', { class: 'hero-text' },
        trip.status === 'IN_PROGRESS' && h('p', { class: 'live' }, T.live),
        h('h1', {}, title),
        h('p', {}, dates(start, end, true)))),
    h('div', { class: 'intro' },
      facts.length > 0 && h('p', { class: 'facts' }, facts.join(' · ')),
      trip.pending > 0 && h('p', { class: 'pending', role: 'status' }, T.pending(trip.pending)),
      trip.description && h('p', { class: 'description' }, trip.description)),
    mapBox,
    h('main', { class: 'steps' }, steps,
      trip.loose.moments.length > 0 && h('section', { class: 'loose' },
        trip.steps.length > 0 && h('h2', {}, T.more),
        renderMoments(trip.loose, '', trip, s))),
    renderFooter(s)));

  return showMap(mapBox, trip, steps);
}

function renderStep(step, index, trip, s) {
  const names = step.places.map(placeName).filter(Boolean);
  const title = step.title || names.join(', ') || T.step(index + 1);
  const mode = index > 0 && T.modes[step.transportFromPrevious];
  const when = dates(step.startDate, step.endDate, false);
  const where = step.title ? names.join(', ') : '';
  const el = h('section', { class: step.planned ? 'step planned' : 'step', id: `etape-${index + 1}` },
    mode && h('p', { class: 'leg' }, mode),
    h('div', { class: 'step-head' },
      h('span', { class: 'number', 'aria-hidden': true }, String(index + 1)),
      h('h2', {}, title, step.planned && h('span', { class: 'tag' }, T.planned)),
      (when || where) && h('p', { class: 'meta' }, [when, where].filter((x) => x && x !== title).join(' · '))),
    step.description && h('p', { class: 'description' }, step.description),
    renderMoments(step, title, trip, s));
  el.label = title;
  return el;
}

/** Une étape racontée montre ses récits ; ce qu'ils ne citent pas est replié. Sans récit, tout est visible. */
function renderMoments(step, title, trip, s) {
  const { stories, rest } = splitMoments(step, trip.mediaById);
  const others = rest.map((m) => (m.excursion ? excursionCard(m.excursion, s) : gallery(m.media, s, step.media)));
  if (!stories.length) return others;
  const photos = rest.reduce((n, m) => n + (m.media ?? m.excursion.media).length, 0);
  return [
    ...stories.map((story) => renderStory(story, title, trip, s)),
    others.length > 0 && h('details', { class: 'rest' },
      h('summary', {}, h('span', {}, photos ? T.otherPhotos(photos) : T.otherOutings)),
      others),
  ];
}

function excursionLabels(e) {
  const names = (e.places ?? []).map(placeName).filter(Boolean);
  const activity = T.activities[e.activity] ?? T.activities.OTHER;
  const title = e.title || names[0] || activity;
  return { title, meta: [title !== activity && activity, dates(e.date, null, false)].filter(Boolean).join(' · ') };
}

/** Sans photo, tout tient sur la carte : rien à ouvrir. */
function excursionCard(e, s) {
  const { title, meta } = excursionLabels(e);
  const cover = e.media.find((m) => m.type !== 'VIDEO') ?? e.media[0];
  return h(cover ? 'button' : 'div', { class: 'card outing', onclick: cover && (() => openExcursion(e, s)) },
    cover && picture(thumb(cover), '', s),
    h('span', { class: 'card-text' },
      h('strong', {}, title, e.planned && h('span', { class: 'tag' }, T.planned)),
      meta && h('span', { class: 'meta' }, meta),
      e.notes && h('span', { class: cover ? 'excerpt' : 'notes' }, e.notes),
      cover && h('span', { class: 'read' }, T.seeOuting)));
}

function renderFooter(s) {
  const { tripId, feedId, key } = s.link;
  const android = /Android/i.test(navigator.userAgent) && feedId !== EXAMPLE;
  const query = new URLSearchParams({ t: tripId, o: feedId, k: key });
  return h('footer', {},
    h('img', { src: '../logo.svg', alt: 'Weavit', width: 64 }),
    h('p', {}, T.footer),
    (android || PLAY_URL) && h('p', { class: 'actions' },
      android && h('a', { class: 'button quiet', href: `weavit://view?${query}` }, T.openApp),
      PLAY_URL && h('a', { class: 'button', href: PLAY_URL }, T.create)),
    h('p', {}, h('a', { href: T.privacyUrl }, T.privacy)));
}

window.addEventListener('hashchange', start);
start();
