import { readInvitation, appUrl, PLAY_URL } from './lien.js';

const FR = {
  page: 'Invitation à un voyage',
  title: (name) => (name ? `Rejoignez « ${name} »` : 'Rejoignez un voyage'),
  intro: 'On vous invite à compléter ce voyage dans Weavit : étapes, photos et récits.',
  open: 'Ouvrir dans Weavit',
  installTitle: "Vous n'avez pas encore Weavit ?",
  steps: ["Installez l'application.", 'Revenez sur cette page et touchez « Ouvrir dans Weavit ».'],
  install: 'Installer Weavit',
  phoneTitle: 'À ouvrir sur un téléphone Android',
  phone: "Weavit existe seulement sur Android. Envoyez-vous ce lien, puis touchez-le sur votre téléphone.",
  copy: 'Copier le lien',
  copied: 'Lien copié',
  brokenTitle: 'Ce lien est incomplet',
  broken: "Il a sans doute été coupé en route. Demandez à la personne qui vous invite de vous le renvoyer.",
};
const EN = {
  page: 'Trip invitation',
  title: (name) => (name ? `Join “${name}”` : 'Join a trip'),
  intro: 'You are invited to add to this trip in Weavit: steps, photos and stories.',
  open: 'Open in Weavit',
  installTitle: "Don't have Weavit yet?",
  steps: ['Install the app.', 'Come back to this page and tap “Open in Weavit”.'],
  install: 'Install Weavit',
  phoneTitle: 'Open it on an Android phone',
  phone: 'Weavit is only available on Android. Send yourself this link, then tap it on your phone.',
  copy: 'Copy link',
  copied: 'Link copied',
  brokenTitle: 'This link is incomplete',
  broken: 'It was probably cut along the way. Ask the person inviting you to send it again.',
};

const french = navigator.language.toLowerCase().startsWith('fr');
const T = french ? FR : EN;
document.documentElement.lang = french ? 'fr' : 'en';

/** Le titre du voyage vient du lien : toujours du texte, jamais du HTML. */
function h(tag, props, ...children) {
  const el = Object.assign(document.createElement(tag), props);
  el.append(...children);
  return el;
}

function copyButton() {
  const button = h('button', { className: 'button main', type: 'button' }, T.copy);
  button.addEventListener('click', async () => {
    await navigator.clipboard.writeText(location.href);
    button.textContent = T.copied;
  });
  return button;
}

function render() {
  const box = document.getElementById('invitation');
  const invitation = readInvitation(location.hash);
  if (!invitation) {
    document.title = `${T.brokenTitle} · Weavit`;
    box.replaceChildren(h('h1', {}, T.brokenTitle), h('p', {}, T.broken));
    return;
  }
  document.title = `${T.page} · Weavit`;
  const intro = [h('h1', {}, T.title(invitation.title)), h('p', {}, T.intro)];
  if (!/Android/i.test(navigator.userAgent)) {
    box.replaceChildren(...intro, h('div', { className: 'card' },
      h('h2', {}, T.phoneTitle), h('p', {}, T.phone), h('div', { className: 'actions' }, copyButton())));
    return;
  }
  box.replaceChildren(
    ...intro,
    h('div', { className: 'actions' }, h('a', { className: 'button main', href: appUrl(invitation) }, T.open)),
    h('div', { className: 'card' },
      h('h2', {}, T.installTitle),
      h('ol', {}, ...T.steps.map((step) => h('li', {}, step))),
      h('a', { className: 'button', href: PLAY_URL, target: '_blank', rel: 'noopener' }, T.install)),
  );
}

window.addEventListener('hashchange', render);
render();
