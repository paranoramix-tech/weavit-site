import * as maplibregl from './vendor/maplibre-gl.mjs';
import { T } from './texts.js';
import { legs } from './route.js';

const STYLES = 'https://tiles.openfreemap.org/styles';
const wide = matchMedia('(min-width: 1000px)');
const still = matchMedia('(prefers-reduced-motion: reduce)');

const collection = (features) => ({ type: 'FeatureCollection', features });
const lineFeature = (coordinates, planned) => ({
  type: 'Feature', properties: { planned }, geometry: { type: 'LineString', coordinates },
});

// --- Fond clair ou sombre : celui du téléphone, sauf choix du lecteur ---

const THEME_KEY = 'weavit-carte';
const night = matchMedia('(prefers-color-scheme: dark)');
const BASE = { light: 'liberty', dark: 'fiord' };
const SEA_BORDER = ['!=', ['get', 'maritime'], 1];
/** Réalisé : moutarde, trait plein cerné. Prévu : tirets, dans une couleur froide. */
const INK = {
  light: { done: '#E8B10C', casing: '#222833', planned: '#384152' },
  dark: { done: '#F2C230', casing: '#171B23', planned: '#F1EFE9' },
};

function savedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value in BASE ? value : null;
  } catch {
    return null;
  }
}

function saveTheme(value) {
  try {
    localStorage.setItem(THEME_KEY, value);
  } catch {
    // Stockage refusé : le choix vaut pour cette lecture.
  }
}

class ThemeControl {
  constructor(theme, onChange) {
    this.theme = theme;
    this.onChange = onChange;
  }

  onAdd() {
    this.button = document.createElement('button');
    this.button.type = 'button';
    this.button.className = 'theme';
    this.button.addEventListener('click', () => {
      this.theme = this.theme === 'dark' ? 'light' : 'dark';
      this.label();
      this.onChange(this.theme);
    });
    this.label();
    this.box = document.createElement('div');
    this.box.className = 'maplibregl-ctrl maplibregl-ctrl-group';
    this.box.append(this.button);
    return this.box;
  }

  /** Le bouton nomme le fond qu'on obtient en le touchant. */
  label() {
    this.button.textContent = this.theme === 'dark' ? T.mapLight : T.mapDark;
  }

  onRemove() {
    this.box.remove();
  }
}

function legend(container, done, planned) {
  const box = document.createElement('ul');
  box.className = 'legend';
  for (const [shown, name, text] of [[done, 'done', T.done], [planned, 'planned', T.planned]]) {
    if (!shown) continue;
    const item = document.createElement('li');
    item.className = name;
    item.textContent = text;
    box.append(item);
  }
  container.append(box);
}

/** Carte du voyage : parcours réalisé et prévu, traces GPS et étapes numérotées, liées aux sections [stepElements]. */
export function showMap(container, trip, stepElements) {
  const stops = trip.steps.map((s) => s.places.filter((p) => p.lat || p.lng).map((p) => [p.lng, p.lat]));
  const routes = legs(trip);
  const outings = trip.steps.flatMap((s) => s.excursions).filter((e) => e.places?.[0]?.lat || e.places?.[0]?.lng)
    .map((e) => ({ planned: e.planned, at: [e.places[0].lng, e.places[0].lat] }));
  const all = [...stops.flat(), ...routes.flatMap((r) => r.points), ...trip.tracks.flat(), ...outings.map((o) => o.at)];
  if (!all.length && trip.destination) all.push([trip.destination.lng, trip.destination.lat]);
  if (!all.length) {
    container.remove();
    return null;
  }
  const bounds = all.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(all[0], all[0]));
  let theme = savedTheme() ?? (night.matches ? 'dark' : 'light');
  let map;
  try {
    map = new maplibregl.Map({
      container,
      style: `${STYLES}/${BASE[theme]}`,
      bounds,
      fitBoundsOptions: { padding: { top: 64, bottom: 124, left: 48, right: 48 }, maxZoom: 13 },
      cooperativeGestures: !wide.matches,
      attributionControl: { compact: true },
      locale: {
        'CooperativeGesturesHandler.MobileHelpText': T.zoomHint,
        'CooperativeGesturesHandler.WindowsHelpText': T.wheelHint,
      },
    });
  } catch {
    // Pas de WebGL sur cet appareil : le carnet se lit sans carte.
    container.remove();
    return null;
  }
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

  map.addControl(new ThemeControl(theme, (chosen) => {
    theme = chosen;
    saveTheme(chosen);
    map.setStyle(`${STYLES}/${BASE[theme]}`, { diff: false });
  }), 'top-left');

  // À chaque fond : le changer efface les calques du voyage.
  map.on('style.load', () => {
    const ink = INK[theme];
    if (theme === 'dark') {
      // La mer se distingue mal de la terre dans ce fond ; ses frontières et réserves maritimes brouillent le trajet.
      if (map.getLayer('water')) map.setPaintProperty('water', 'fill-color', '#1B2230');
      for (const { id, 'source-layer': from } of map.getStyle().layers) {
        if (from === 'park') map.setLayoutProperty(id, 'visibility', 'none');
        if (from === 'boundary') map.setFilter(id, ['all', map.getFilter(id) ?? true, SEA_BORDER]);
      }
    }
    const label = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
    const round = { 'line-cap': 'round', 'line-join': 'round' };
    const lines = [
      ...routes.map((r) => lineFeature(r.points, r.planned)),
      ...trip.tracks.map((points) => lineFeature(points, false)),
    ];
    map.addSource('route', { type: 'geojson', data: collection(lines) });
    map.addSource('outings', {
      type: 'geojson',
      data: collection(outings.map((o) => ({
        type: 'Feature', properties: { planned: o.planned }, geometry: { type: 'Point', coordinates: o.at },
      }))),
    });
    const only = (planned) => ['==', ['get', 'planned'], planned];
    map.addLayer({
      id: 'planned', type: 'line', source: 'route', filter: only(true), layout: { 'line-join': 'round' },
      paint: { 'line-color': ink.planned, 'line-width': 3, 'line-dasharray': [2, 1.6] },
    }, label);
    map.addLayer({
      id: 'done-casing', type: 'line', source: 'route', filter: only(false), layout: round,
      paint: { 'line-color': ink.casing, 'line-width': 7 },
    }, label);
    map.addLayer({
      id: 'done', type: 'line', source: 'route', filter: only(false), layout: round,
      paint: { 'line-color': ink.done, 'line-width': 4 },
    }, label);
    map.addLayer({
      id: 'outings', type: 'circle', source: 'outings',
      paint: {
        'circle-radius': 5,
        'circle-color': ['case', ['get', 'planned'], theme === 'dark' ? '#45516E' : '#FFFFFF', ink.done],
        'circle-stroke-width': 2,
        'circle-stroke-color': ['case', ['get', 'planned'], ink.planned, ink.casing],
      },
    });
  });
  const parts = [...trip.steps, ...routes, ...outings];
  legend(container, trip.tracks.length > 0 || parts.some((p) => !p.planned), parts.some((p) => p.planned));

  const markers = stops.map((points, i) => {
    if (!points.length) return null;
    const el = document.createElement('button');
    el.className = trip.steps[i].planned ? 'marker planned' : 'marker';
    el.textContent = String(i + 1);
    el.addEventListener('click', () => {
      stepElements[i].scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
    });
    new maplibregl.Marker({ element: el }).setLngLat(points[0]).addTo(map);
    // Après addTo, qui pose sa propre étiquette.
    el.setAttribute('aria-label', T.seeStep(i + 1, stepElements[i].label) + (trip.steps[i].planned ? `, ${T.planned}` : ''));
    return el;
  });

  // Grand écran : la carte reste à côté du texte et suit l'étape lue.
  let active = -1;
  const follow = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const i = stepElements.indexOf(entry.target);
      if (!entry.isIntersecting || i === active) continue;
      markers[active]?.classList.remove('active');
      active = i;
      markers[i]?.classList.add('active');
      if (wide.matches && stops[i].length) {
        map.easeTo({ center: stops[i][0], duration: still.matches ? 0 : 900 });
      }
    }
  }, { rootMargin: '-45% 0px -50% 0px' });
  stepElements.forEach((el) => follow.observe(el));

  return {
    remove() {
      follow.disconnect();
      map.remove();
    },
  };
}
