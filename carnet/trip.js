// Met en forme la vue publiée par l'app (TripSnapshotCodec.viewOf) pour l'affichage.

import { markPlanned } from './route.js';
import { momentsOf } from './moments.js';

const values = (o) => Object.values(o ?? {});
const byPosition = (a, b) => (a.position < b.position ? -1 : a.position > b.position ? 1 : 0);
const byDate = (a, b) => (a.takenAt ?? Infinity) - (b.takenAt ?? Infinity) || (a.id < b.id ? -1 : 1);

export const placeName = (p) => p?.label || p?.city || p?.displayName?.split(',')[0] || p?.country || '';

export function readTrip(view, tripId) {
  const trip = view.trip?.[tripId];
  if (!trip) throw new Error('Voyage illisible');
  // Seuls les médias dont la copie chiffrée est déjà en ligne peuvent être montrés.
  const media = values(view.media).filter((m) => m.webThumbId || m.webDisplayId).sort(byDate);
  const pending = values(view.media).length - media.length;
  const excursions = values(view.excursions).sort(byPosition);
  const stories = values(view.stories).sort(byPosition);
  const steps = values(view.steps).filter((s) => !s.deletedAt).sort(byPosition).map((s) => {
    const destinations = [...(s.destinations ?? [])].sort((a, b) => a.position - b.position);
    const places = destinations.map((d) => d.place);
    const own = excursions.filter((e) => e.stepId === s.id).map((e) => ({
      ...e, media: media.filter((m) => m.excursionId === e.id),
    }));
    const filed = new Set(own.flatMap((e) => e.media));
    return {
      ...s,
      places,
      placeModes: destinations.map((d) => d.transportMode),
      excursions: own,
      stories: stories.filter((x) => x.stepId === s.id),
      media: media.filter((m) => m.stepId === s.id && !filed.has(m)),
    };
  });
  markPlanned(trip, steps);
  const mediaById = new Map(media.map((m) => [m.id, m]));
  for (const step of steps) step.moments = momentsOf(step, mediaById, view.tracks);
  const stepIds = new Set(steps.map((s) => s.id));
  const loose = {
    excursions: [],
    stories: stories.filter((s) => !stepIds.has(s.stepId)),
    media: media.filter((m) => !stepIds.has(m.stepId)),
  };
  const tracks = values(view.tracks).flatMap((t) => t.segments ?? []).map((seg) => {
    const line = [];
    for (let i = 0; i + 3 < seg.points.length; i += 4) line.push([seg.points[i + 1], seg.points[i]]);
    return line;
  }).filter((line) => line.length > 1);
  return {
    ...trip,
    steps,
    routes: view.routes,
    tracks,
    media,
    pending,
    loose: { ...loose, moments: momentsOf(loose, mediaById) },
    cover: media.find((m) => m.id === trip.coverMediaId) ?? media.find((m) => m.type !== 'VIDEO') ?? media[0],
    mediaById,
    excursionById: new Map(steps.flatMap((s) => s.excursions).map((e) => [e.id, e])),
  };
}
