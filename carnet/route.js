// Parcours du voyage : mêmes trajets que l'app (ItineraryPlanner et PolylineCodec dans weavit-app), séparés en
// réalisé et prévu. Les tracés routés viennent de `routes`, publiés par l'app ; sinon, ligne directe.

/** Date du jour du lecteur, AAAA-MM-JJ, comparable aux dates du carnet. */
export function today(now = new Date()) {
  const two = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/** Ajoute `planned` aux étapes et à leurs excursions : vrai si elles sont encore à venir. */
export function markPlanned(trip, steps, day = today()) {
  const over = trip.status === 'COMPLETED' || trip.status === 'ARCHIVED';
  // Sans date, une étape est faite si une étape suivante a déjà commencé.
  let reached = false;
  for (const step of [...steps].reverse()) {
    const start = step.startDate ?? step.endDate;
    if (over) step.planned = false;
    else if (start) step.planned = start > day;
    else step.planned = !reached;
    if (!step.planned) reached = true;
    const finished = over || (step.endDate ? step.endDate < day : false);
    for (const e of step.excursions) {
      if (over || e.status === 'DONE') e.planned = false;
      else if (e.date) e.planned = e.date > day;
      else e.planned = !finished;
    }
  }
}

const point = (p) => [p.lng, p.lat];
const located = (p) => p && (p.lat || p.lng);
const via = (text) => (text ?? '').replace(/^~/, '').split(';').map((pair) => pair.split(',').map(Number))
  .filter((c) => c.length === 2 && c.every(Number.isFinite)).map(([lat, lng]) => [lng, lat]);

/** Trajets du voyage : `{ points: [[lng, lat]…], planned }`. */
export function legs(trip) {
  const result = [];
  const add = (key, from, to, mode, passing, planned) => {
    if (!located(from) || !located(to)) return;
    const stops = [point(from), ...via(passing), point(to)];
    const drawn = passing?.startsWith('~');
    const routed = trip.routes?.[key] && decodePolyline(trip.routes[key]);
    const points = routed?.length > 1 ? routed : mode === 'PLANE' && !drawn ? arcs(stops) : stops;
    result.push({ points, planned });
  };
  const steps = trip.steps.filter((s) => s.places.length);
  steps.forEach((b, i) => {
    const a = steps[i - 1];
    if (a) add(`${a.id}>${b.id}`, a.places.at(-1), b.places[0], b.transportFromPrevious ?? trip.transportMode, b.viaPoints, b.planned);
    b.places.slice(1).forEach((to, j) => {
      const mode = b.placeModes[j + 1] ?? b.transportWithin ?? trip.transportMode;
      add(`${b.id}#${j}`, b.places[j], to, mode, to.via, b.planned);
    });
  });
  for (const step of trip.steps) {
    for (const e of step.excursions) {
      const places = e.places ?? [];
      // Une excursion enregistrée au GPS a déjà sa trace.
      if (!e.trackSessionId) {
        places.slice(1).forEach((to, j) => {
          add(`x:${e.id}#${j}`, places[j], to, e.transportMode ?? trip.transportMode, to.via, e.planned);
        });
      }
      const near = nearest(step.places.filter(located), places[0]);
      if (e.accessMode && near && near.meters >= 50) add(`x:${e.id}>`, near.place, places[0], e.accessMode, null, e.planned);
    }
  }
  return result;
}

const rad = (degrees) => (degrees * Math.PI) / 180;
const EARTH_METERS = 6371008.8;

function angle([lng1, lat1], [lng2, lat2]) {
  const h = Math.sin(rad(lat2 - lat1) / 2) ** 2
    + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(h)));
}

function nearest(places, target) {
  if (!places.length || !located(target)) return null;
  return places.map((place) => ({ place, meters: angle(point(place), point(target)) * EARTH_METERS }))
    .reduce((a, b) => (b.meters < a.meters ? b : a));
}

/** Vol : arc de grand cercle entre deux points. */
function arcs(stops) {
  return stops.slice(1).flatMap((b, i) => {
    const arc = greatCircle(stops[i], b);
    return i === 0 ? arc : arc.slice(1);
  });
}

function greatCircle(a, b) {
  const d = angle(a, b);
  if (d < 1e-9) return [a, b];
  const count = Math.min(128, Math.max(2, Math.ceil((d * EARTH_METERS) / 50000) + 1));
  const [lng1, lat1, lng2, lat2] = [...a, ...b].map(rad);
  let last = a[0];
  return Array.from({ length: count }, (_, i) => {
    const f = i / (count - 1);
    const ka = Math.sin((1 - f) * d) / Math.sin(d);
    const kb = Math.sin(f * d) / Math.sin(d);
    const x = ka * Math.cos(lat1) * Math.cos(lng1) + kb * Math.cos(lat2) * Math.cos(lng2);
    const y = ka * Math.cos(lat1) * Math.sin(lng1) + kb * Math.cos(lat2) * Math.sin(lng2);
    const z = ka * Math.sin(lat1) + kb * Math.sin(lat2);
    let lng = (Math.atan2(y, x) * 180) / Math.PI;
    while (lng - last > 180) lng -= 360;
    while (lng - last < -180) lng += 360;
    last = lng;
    return [lng, (Math.atan2(z, Math.hypot(x, y)) * 180) / Math.PI];
  });
}

/** Format « polyline » de Google, précision 5. */
export function decodePolyline(text) {
  const points = [];
  let i = 0;
  let lat = 0;
  let lng = 0;
  const next = () => {
    let result = 0;
    let shift = 0;
    let b;
    do {
      b = text.charCodeAt(i++) - 63;
      result |= (b & 31) << shift;
      shift += 5;
    } while (b >= 32);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (i < text.length) {
    lat += next();
    lng += next();
    points.push([lng / 1e5, lat / 1e5]);
  }
  return points.every((p) => p.every(Number.isFinite)) ? points : [];
}
