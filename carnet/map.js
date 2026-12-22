import * as maplibregl from './vendor/maplibre-gl.mjs';
import { T } from './texts.js';

const STYLES = 'https://tiles.openfreemap.org/styles';
const wide = matchMedia('(min-width: 1000px)');
const still = matchMedia('(prefers-reduced-motion: reduce)');

const lineFeature = (coordinates) => ({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates } });
const collection = (features) => ({ type: 'FeatureCollection', features });

/** Carte du voyage : itinéraire, traces GPS et étapes numérotées, liées aux sections [stepElements]. */
export function showMap(container, trip, stepElements) {
  const stops = trip.steps.map((s) => s.places.filter((p) => p.lat || p.lng).map((p) => [p.lng, p.lat]));
  const route = stops.flat();
  const all = [...route, ...trip.tracks.flat()];
  if (!all.length && trip.destination) all.push([trip.destination.lng, trip.destination.lat]);
  if (!all.length) {
    container.remove();
    return null;
  }
  const bounds = all.reduce((b, p) => b.extend(p), new maplibregl.LngLatBounds(all[0], all[0]));
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  let map;
  try {
    map = new maplibregl.Map({
      container,
      style: `${STYLES}/${dark ? 'dark' : 'liberty'}`,
      bounds,
      fitBoundsOptions: { padding: { top: 64, bottom: 72, left: 48, right: 48 }, maxZoom: 13 },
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

  map.on('load', () => {
    const firstLabel = map.getStyle().layers.find((l) => l.type === 'symbol')?.id;
    const round = { 'line-cap': 'round', 'line-join': 'round' };
    map.addSource('route', { type: 'geojson', data: collection(route.length > 1 ? [lineFeature(route)] : []) });
    map.addSource('tracks', { type: 'geojson', data: collection(trip.tracks.map(lineFeature)) });
    map.addLayer({
      id: 'route', type: 'line', source: 'route', layout: round,
      paint: { 'line-color': dark ? '#E4E8EF' : '#384152', 'line-width': 3, 'line-dasharray': [0.1, 2] },
    }, firstLabel);
    map.addLayer({
      id: 'tracks', type: 'line', source: 'tracks', layout: round,
      paint: { 'line-color': '#E8B10C', 'line-width': 4 },
    }, firstLabel);
  });

  const markers = stops.map((points, i) => {
    if (!points.length) return null;
    const el = document.createElement('button');
    el.className = 'marker';
    el.textContent = String(i + 1);
    el.addEventListener('click', () => {
      stepElements[i].scrollIntoView({ behavior: still.matches ? 'auto' : 'smooth', block: 'start' });
    });
    new maplibregl.Marker({ element: el }).setLngLat(points[0]).addTo(map);
    // Après addTo, qui pose sa propre étiquette.
    el.setAttribute('aria-label', T.seeStep(i + 1, stepElements[i].label));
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
