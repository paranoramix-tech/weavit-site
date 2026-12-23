"""Briques des voyages d'exemple, au format trip.json de l'app (TripSnapshotCodec, dépôt weavit-app)."""
import json
import math
import pathlib
import uuid
from datetime import datetime, timedelta, timezone

from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).parent
OUT = ROOT.parent / "voyage-exemple"
THUMB_PX = 400


class Voyage:
    """Un voyage fictif : [year]/[month] et [utc] (décalage horaire) datent tout, [country] complète les lieux.
    [photo_px] : largeur maximale des photos."""

    def __init__(self, slug, title, description, *, year, month, utc, country, country_code, photos, prefix=None, photo_px=1280):
        self.photo_px = photo_px
        self.slug, self.title, self.description = slug, title, description
        self.year, self.month, self.zone = year, month, timezone(timedelta(hours=utc))
        self.country, self.country_code, self.source = country, country_code, pathlib.Path(photos) / slug
        self.prefix = slug + "/" if prefix is None else prefix
        self.steps, self.excursions, self.stories, self.media, self.tracks, self.uploads = [], [], [], [], [], []

    def uid(self, name):
        """Identifiant fixe : réinstaller remet le même voyage au lieu d'en créer un second."""
        return str(uuid.uuid5(uuid.NAMESPACE_URL, f"https://weavit.ovh/voyage-exemple/{self.prefix}{name}"))

    def at(self, day, hour, minute=0):
        return int(datetime(self.year, self.month, day, hour, minute, tzinfo=self.zone).timestamp() * 1000)

    def date(self, day):
        return f"{self.year}-{self.month:02d}-{day:02d}"

    def stamps(self):
        """Créé avant le départ, modifié au retour (la page remet la date du jour en l'installant)."""
        return {"createdAt": self.at(1, 0), "updatedAt": self.at(28, 20)}

    def place(self, name, lat, lng, city, street=None):
        parts = dict.fromkeys(x for x in (street, city, self.country) if x)
        p = {"displayName": ", ".join(parts), "lat": lat, "lng": lng, "city": city, "countryCode": self.country_code,
             "country": self.country, "label": name}
        return p | ({"street": street} if street else {})

    def step(self, key, title, first, last, where, text, mode=None):
        s = {"id": self.uid(key), "position": f"a{len(self.steps)}", "title": title, "description": text,
             "startDate": self.date(first), "endDate": self.date(last), **self.stamps(),
             "destinations": [{"id": self.uid(f"{key}/lieu"), "position": 0, "place": where}]}
        self.steps.append(s | ({"transportFromPrevious": mode} if mode else {}))

    def excursion(self, key, step_key, title, activity, places, day, start, minutes, **more):
        rank = sum(e["stepId"] == self.uid(step_key) for e in self.excursions)
        self.excursions.append({
            "id": self.uid(key), "stepId": self.uid(step_key), "position": f"a{rank}", "title": title,
            "activity": activity, "status": "DONE", "places": places, "date": self.date(day), "startTime": start,
            "durationMinutes": minutes, **self.stamps()} | more)

    def photo(self, file, step_key, taken, lat, lng, excursion_key=None):
        folder = OUT / "photos" / self.slug
        folder.mkdir(parents=True, exist_ok=True)
        image = ImageOps.exif_transpose(Image.open(self.source / f"{file}.jpg")).convert("RGB")
        image.thumbnail((self.photo_px, self.photo_px * 2), Image.LANCZOS)
        image.save(folder / f"{file}.jpg", "JPEG", quality=88, progressive=True)
        thumb = image.copy()
        thumb.thumbnail((THUMB_PX, THUMB_PX), Image.LANCZOS)
        thumb.save(folder / f"{file}-min.jpg", "JPEG", quality=80)
        media_id = self.uid(f"photo/{file}")
        m = {"id": media_id, "stepId": self.uid(step_key), "type": "PHOTO", "mimeType": "image/jpeg", "takenAt": taken,
             "lat": lat, "lng": lng, "width": image.width, "height": image.height,
             "sizeBytes": (folder / f"{file}.jpg").stat().st_size, "cloudStepKey": self.uid(step_key), "createdAt": taken}
        self.media.append(m | ({"excursionId": self.uid(excursion_key)} if excursion_key else {}))
        # Même forme de nom que l'app (MediaSyncer.fileName) ; la page complète le média avec ses fichiers Drive.
        name = datetime.fromtimestamp(taken / 1000, self.zone).strftime("IMG_%Y%m%d_%H%M%S_") + media_id[:6] + ".jpg"
        self.uploads.append({"media": media_id, "name": name, "photo": f"photos/{self.slug}/{file}.jpg",
                             "thumb": f"photos/{self.slug}/{file}-min.jpg"})

    def walk(self, step_key, day, hour, minute, *, name=None, spacing=6, speed=1.05, pause_at=None, pause_minutes=12):
        """Trace GPS à pied le long de <slug>-trace.json (<slug>-trace-<name>.json s'il y en a plusieurs) : un point tous les
        [spacing] mètres. Renvoie sa durée en minutes."""
        key = f"trace-{name}" if name else "trace"
        start = clock = self.at(day, hour, minute)
        line = json.loads((ROOT / "voyages" / f"{self.slug}-{key}.json").read_text())
        points = []
        halt = min(range(1, len(line)), key=lambda i: math.dist(line[i], pause_at)) if pause_at else None
        for i, ((x1, y1), (x2, y2)) in enumerate(zip(line, line[1:])):
            metres = math.hypot((x2 - x1) * 111320 * math.cos(math.radians(y1)), (y2 - y1) * 110574)
            n = max(1, round(metres / spacing))
            for k in range(n):
                wobble = math.sin(len(points) * 1.7) * 6e-6
                points += [round(y1 + (y2 - y1) * k / n + wobble, 6), round(x1 + (x2 - x1) * k / n - wobble, 6)]
                points += [int(clock), 4 + (i % 3)]
                clock += metres / n / speed * 1000
            if i + 1 == halt:
                clock += pause_minutes * 60_000
        end = int(clock)
        self.tracks.append({
            "id": self.uid(key), "stepId": self.uid(step_key), "status": "FINISHED", "startedAt": start, "endedAt": end,
            "segments": [{"id": self.uid(f"{key}/1"), "mode": "FOOT", "startedAt": start, "endedAt": end, "points": points}]})
        return round((end - start) / 60_000)

    def story(self, key, step_key, title, cover, day, blocks):
        self.stories.append({
            "id": self.uid(f"story/{key}"), "stepId": self.uid(step_key), "title": title,
            "coverMediaId": self.uid(f"photo/{cover}"), "position": f"a{len(self.stories)}",
            "createdAt": self.at(day, 21), "updatedAt": self.at(day, 22),
            "blocks": [{"id": f"b{i}"} | block for i, block in enumerate(blocks, 1)]})

    def image(self, file, caption=""):
        return {"type": "image", "media": self.uid(f"photo/{file}"), "caption": caption}

    def write(self, destination, first, last, cover, categories, mode=None):
        trip = {"id": self.uid("voyage"), "title": self.title, "status": "COMPLETED", **self.stamps(),
                "description": self.description, "visibility": "PRIVATE", "destination": destination,
                "startDate": self.date(first), "endDate": self.date(last), "categories": categories,
                "coverMediaId": self.uid(f"photo/{cover}")} | ({"transportMode": mode} if mode else {})

        def by_id(items):
            return {x["id"]: x for x in sorted(items, key=lambda x: x["id"])}

        snapshot = {"format": 1, "tripId": trip["id"], "trip": by_id([trip]), "steps": by_id(self.steps),
                    "stories": by_id(self.stories), "media": by_id(self.media), "tracks": by_id(self.tracks), "members": {},
                    "excursions": by_id(self.excursions)}
        folders = {s["id"]: f"{i:02d} - {s['title']}" for i, s in enumerate(self.steps, 1)}
        out = OUT / "voyages" / f"{self.slug}.json"
        out.parent.mkdir(exist_ok=True)
        out.write_text(json.dumps({"snapshot": snapshot, "uploads": self.uploads, "stepFolders": folders},
                                  ensure_ascii=False, separators=(",", ":")))
        size = sum(m["sizeBytes"] for m in self.media) * 2 / 1e6
        points = sum(len(t["segments"][0]["points"]) // 4 for t in self.tracks)
        print(f"{self.title} : {len(self.steps)} étapes, {len(self.excursions)} excursions, {len(self.stories)} récits, "
              f"{len(self.uploads)} photos, {points} points GPS, {size:.1f} Mo")


def text(value):
    return {"type": "text", "text": value}


def heading(value):
    return {"type": "heading", "text": value}


def quote(value, author):
    return {"type": "quote", "text": value, "author": author}


def bullets(*items):
    return {"type": "bullets", "ordered": False, "items": list(items)}


def location(name, lat, lng):
    return {"type": "location", "name": name, "lat": lat, "lng": lng}


DIVIDER = {"type": "divider"}
