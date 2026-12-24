// Fil d'une étape : photos, excursions et récits dans l'ordre où ils ont été vécus.

const HOUR_MS = 36e5;
const DAY_MS = 24 * HOUR_MS;

/** Heure (epoch) d'une date AAAA-MM-JJ sur place ; le décalage horaire est estimé par la longitude. */
const onSite = (date, time, lng = 0) => Date.parse(`${date}T${time.slice(0, 5)}:00Z`) - Math.round(lng / 15) * HOUR_MS;

const earliest = (times) => times.reduce((a, b) => (b < a ? b : a), Infinity);

/** Début d'une excursion : sa trace GPS, sa première photo, sinon la date saisie ; sans heure, midi. */
function excursionStart(e, step, tracks) {
  const walked = tracks?.[e.trackSessionId]?.startedAt;
  if (walked) return walked;
  const lng = e.places?.[0]?.lng ?? step.places?.[0]?.lng;
  const noon = e.date && onSite(e.date, '12:00', lng);
  // Une photo d'un autre jour (reçue plus tard, appareil mal réglé) ne déplace pas l'excursion.
  const shot = earliest(e.media.map((m) => m.takenAt).filter((t) => t && (!noon || Math.abs(t - noon) < DAY_MS)));
  if (shot < Infinity) return shot;
  return e.date ? onSite(e.date, e.startTime ?? '12:00', lng) : Infinity;
}

/** Début d'un récit : sa première photo ; sans photo, le jour où il a été écrit s'il l'a été pendant l'étape. */
function storyStart(story, step, mediaById) {
  const ids = [...(story.blocks ?? []).map((b) => b.media), story.coverMediaId];
  const shot = earliest(ids.map((id) => mediaById.get(id)?.takenAt).filter(Boolean));
  if (shot < Infinity) return shot;
  const written = story.createdAt;
  const during = written && step.startDate && written >= onSite(step.startDate, '00:00', step.places?.[0]?.lng)
    && written < onSite(step.endDate ?? step.startDate, '00:00', step.places?.[0]?.lng) + DAY_MS;
  return during ? written : Infinity;
}

/**
 * Moments de l'étape, du plus ancien au plus récent : `{ excursion }`, `{ story }` ou `{ media: […] }` pour les
 * photos qui se suivent. Ce qui n'a pas de date va à la fin.
 */
export function momentsOf(step, mediaById, tracks) {
  const entries = [
    ...step.stories.map((story) => ({ at: storyStart(story, step, mediaById), story })),
    ...step.excursions.map((excursion) => ({ at: excursionStart(excursion, step, tracks), excursion })),
    ...step.media.map((photo) => ({ at: photo.takenAt ?? Infinity, photo })),
  ].sort((a, b) => (a.at === b.at ? 0 : a.at - b.at)); // Tri stable : à égalité, le récit et l'excursion passent devant.
  const moments = [];
  for (const { story, excursion, photo } of entries) {
    if (story) moments.push({ story });
    else if (excursion) moments.push({ excursion });
    else if (moments.at(-1)?.media) moments.at(-1).media.push(photo);
    else moments.push({ media: [photo] });
  }
  return moments;
}

/**
 * Sépare les récits du reste : `rest` garde les photos et excursions qu'aucun récit ne cite, regroupées comme avant.
 * Sans récit, rien n'est retiré.
 */
export function splitMoments(step, mediaById) {
  const stories = step.moments.filter((m) => m.story).map((m) => m.story);
  const blocks = stories.flatMap((story) => story.blocks ?? []);
  const photos = new Set(blocks.map((b) => mediaById.get(b.media)).filter(Boolean));
  const outings = new Set(blocks.filter((b) => b.type === 'excursion').map((b) => b.excursion));
  const rest = [];
  for (const { excursion, media } of step.moments) {
    if (excursion && !outings.has(excursion.id)) rest.push({ excursion });
    const left = (media ?? []).filter((x) => !photos.has(x));
    if (!left.length) continue;
    // Deux groupes que seul un récit séparait n'en font plus qu'un.
    if (rest.at(-1)?.media) rest.at(-1).media.push(...left);
    else rest.push({ media: left });
  }
  return { stories, rest };
}
