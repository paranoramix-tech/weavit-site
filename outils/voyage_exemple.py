#!/usr/bin/env python3
"""Fabrique le voyage d'exemple « Lisbonne et la côte » (voyage-exemple/), au format trip.json de l'app.

Usage : python3 outils/voyage_exemple.py <dossier des photos>   (pip install pillow)
La page voyage-exemple/ l'écrit ensuite dans le Google Drive du compte choisi.
"""
import json
import math
import pathlib
import sys
import uuid
from datetime import datetime, timedelta, timezone

from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).parent
OUT = ROOT.parent / "voyage-exemple"
PHOTOS = pathlib.Path(sys.argv[1])
LISBON_TIME = timezone(timedelta(hours=1))  # heure d'été du Portugal
THUMB_PX = 400


def uid(name):
    """Identifiant fixe : réinstaller remet le même voyage au lieu d'en créer un second."""
    return str(uuid.uuid5(uuid.NAMESPACE_URL, f"https://weavit.ovh/voyage-exemple/{name}"))


def at(day, hour, minute=0):
    return int(datetime(2026, 4, day, hour, minute, tzinfo=LISBON_TIME).timestamp() * 1000)


def place(name, lat, lng, city, street=None):
    p = {"displayName": ", ".join(dict.fromkeys(x for x in (street, city, "Portugal") if x)), "lat": lat, "lng": lng,
         "city": city, "countryCode": "PT", "country": "Portugal", "label": name}
    return p | ({"street": street} if street else {})


def step(key, position, title, first, last, where, text, mode=None):
    s = {"id": uid(key), "position": position, "title": title, "description": text,
         "startDate": f"2026-04-{first}", "endDate": f"2026-04-{last}", "createdAt": at(1, 9), "updatedAt": at(19, 20),
         "destinations": [{"id": uid(f"{key}/lieu"), "position": 0, "place": where}]}
    return s | ({"transportFromPrevious": mode} if mode else {})


def excursion(key, step_key, position, title, activity, places, **more):
    return {"id": uid(key), "stepId": uid(step_key), "position": position, "title": title, "activity": activity,
            "status": "DONE", "places": places, "createdAt": at(1, 9), "updatedAt": at(19, 20)} | more


media = {}


def photo(file, step_key, taken, lat, lng, excursion_key=None):
    image = ImageOps.exif_transpose(Image.open(PHOTOS / f"{file}.jpg")).convert("RGB")
    image.save(OUT / "photos" / f"{file}.jpg", "JPEG", quality=88, progressive=True)
    thumb = image.copy()
    thumb.thumbnail((THUMB_PX, THUMB_PX), Image.LANCZOS)
    thumb.save(OUT / "photos" / f"{file}-min.jpg", "JPEG", quality=80)
    m = {"id": uid(f"photo/{file}"), "stepId": uid(step_key), "type": "PHOTO", "mimeType": "image/jpeg",
         "takenAt": taken, "lat": lat, "lng": lng, "width": image.width, "height": image.height,
         "sizeBytes": (OUT / "photos" / f"{file}.jpg").stat().st_size, "cloudStepKey": uid(step_key), "createdAt": taken}
    if excursion_key:
        m["excursionId"] = uid(excursion_key)
    media[m["id"]] = m
    # Fichiers à envoyer ; la page complète le média avec leurs identifiants Drive.
    uploads.append({"media": m["id"], "photo": f"photos/{file}.jpg", "thumb": f"photos/{file}-min.jpg"})


def walk(start_ms):
    """Trace GPS de la balade : un point tous les 6 m environ, au pas, avec une pause au miradouro."""
    line = json.loads((ROOT / "voyage_exemple_trace.json").read_text())
    points, clock = [], start_ms
    for i, ((x1, y1), (x2, y2)) in enumerate(zip(line, line[1:])):
        metres = math.hypot((x2 - x1) * 86870, (y2 - y1) * 110574)
        n = max(1, round(metres / 6))
        for k in range(n):
            wobble = math.sin(len(points) * 1.7) * 6e-6
            points += [round(x, 6) for x in (y1 + (y2 - y1) * k / n + wobble, x1 + (x2 - x1) * k / n - wobble)]
            points += [int(clock), 4 + (i % 3)]
            clock += metres / n / 1.05 * 1000
        if abs(x2 + 9.1302) < 2e-4 and abs(y2 - 38.7122) < 2e-4 and clock - start_ms < 30 * 60_000:
            clock += 12 * 60_000
    return points, int(clock)


uploads = []
lisbonne = place("Lisbonne", 38.7139, -9.1394, "Lisbonne")
sintra = place("Sintra", 38.7979, -9.3906, "Sintra")
cascais = place("Cascais", 38.6979, -9.4215, "Cascais")
nazare = place("Nazaré", 39.6012, -9.0701, "Nazaré")

steps = [
    step("lisbonne", "a0", "Lisbonne", 12, 13, lisbonne,
         "Pastéis de nata, tram 28 et coucher de soleil sur le Tage. On a vite rangé le plan : il suffit de suivre les rails."),
    step("sintra", "a1", "Sintra", 14, 15, sintra,
         "Le palais de Pena sort de la brume vers dix heures, d'un coup. Arriver tôt, vraiment.", "TRAIN"),
    step("cascais", "a2", "Cascais", 16, 16, cascais,
         "Une journée à vélo le long de l'océan, jusqu'à la plage de Guincho.", "BIKE"),
    step("nazare", "a3", "Nazaré", 17, 19, nazare,
         "Le phare, le vent, et l'océan qui fait un bruit de train.", "CAR"),
]

OUT.joinpath("photos").mkdir(parents=True, exist_ok=True)
photo(16, "lisbonne", at(12, 11, 40), 38.7147, -9.1326)
photo(14, "lisbonne", at(12, 15, 10), 38.7101, -9.1335, "alfama")
photo(5, "lisbonne", at(12, 20, 25), 38.6975, -9.1790)
photo(0, "lisbonne", at(13, 11, 5), 38.6918, -9.2158, "belem")
photo(8, "lisbonne", at(13, 13, 15), 38.6975, -9.2032, "pasteis")
photo(1, "sintra", at(14, 10, 20), 38.7876, -9.3906, "pena")
photo(10, "cascais", at(16, 14, 30), 38.7290, -9.4760, "guincho")
photo(7, "cascais", at(16, 20, 5), 38.7310, -9.4740, "guincho")
photo(2, "nazare", at(17, 16, 45), 39.6050, -9.0840, "phare")
photo(3, "nazare", at(18, 11, 30), 39.6075, -9.0800)
photo(6, "nazare", at(18, 12, 10), 39.6040, -9.0745)

points, end = walk(at(12, 14, 50))
track = {"id": uid("trace"), "stepId": uid("lisbonne"), "status": "FINISHED", "startedAt": at(12, 14, 50), "endedAt": end,
         "segments": [{"id": uid("trace/1"), "mode": "FOOT", "startedAt": at(12, 14, 50), "endedAt": end, "points": points}]}

excursions = [
    excursion("alfama", "lisbonne", "a0", "Du Tage au château, à pied", "HIKE",
              [place("Praça do Comércio", 38.7076, -9.1366, "Lisbonne", "Praça do Comércio"),
               place("Castelo de São Jorge", 38.7139, -9.1335, "Lisbonne", "Castelo de São Jorge")],
              date="2026-04-12", startTime="14:50", durationMinutes=round((end - at(12, 14, 50)) / 60000), transportMode="FOOT",
              rating=5, trackSessionId=uid("trace"),
              notes="La cathédrale, le miradouro de Santa Luzia, puis le château. Ça monte, mais il y a des bancs."),
    excursion("belem", "lisbonne", "a1", "Tour de Belém", "VISIT",
              [place("Tour de Belém", 38.6916, -9.2160, "Lisbonne", "Tour de Belém")],
              date="2026-04-13", startTime="10:30", durationMinutes=120, accessMode="PUBLIC_TRANSPORT", rating=4,
              notes="Arriver tôt : la file d'attente s'allonge vite."),
    excursion("pasteis", "lisbonne", "a2", "Pause pastéis de nata", "FOOD",
              [place("Pastéis de Belém", 38.6975, -9.2032, "Lisbonne", "Rua de Belém")],
              date="2026-04-13", startTime="13:00", durationMinutes=45, accessMode="FOOT", rating=5,
              notes="Deux, encore tièdes. Puis deux autres."),
    excursion("pena", "sintra", "a0", "Palais de Pena", "VISIT",
              [place("Palais de Pena", 38.7876, -9.3906, "Sintra", "Estrada da Pena")],
              date="2026-04-14", startTime="09:30", durationMinutes=150, accessMode="PUBLIC_TRANSPORT", rating=5,
              notes="Redescendre à pied par le parc, à l'ombre."),
    excursion("guincho", "cascais", "a0", "Plage de Guincho", "BEACH",
              [place("Praia do Guincho", 38.7300, -9.4750, "Cascais", "Praia do Guincho")],
              date="2026-04-16", startTime="14:00", durationMinutes=360, accessMode="BIKE", rating=4),
    excursion("phare", "nazare", "a0", "Phare de Nazaré", "VISIT",
              [place("Phare de Nazaré", 39.6047, -9.0853, "Nazaré", "Farol da Nazaré")],
              date="2026-04-17", startTime="16:00", durationMinutes=90, accessMode="FOOT", rating=5),
]


def image(block, file, caption):
    return {"id": block, "type": "image", "media": uid(f"photo/{file}"), "caption": caption}


stories = [
    {"id": uid("story/lisbonne"), "stepId": uid("lisbonne"), "title": "Deux jours à Lisbonne", "coverMediaId": uid("photo/16"),
     "position": "a0", "createdAt": at(13, 21), "updatedAt": at(13, 22), "blocks": [
         image("b1", 16, "Les toits de Lisbonne et le Tage"),
         {"id": "b2", "type": "text", "text": "Arrivés en fin de matinée, on a posé les sacs et filé vers le Tage. La ville monte et "
          "descend sans arrêt : on comprend vite pourquoi le tram 28 est si populaire."},
         image("b3", 14, "Le tram"),
         {"id": "b4", "type": "heading", "text": "Ce qu'on a adoré"},
         {"id": "b5", "type": "bullets", "ordered": False, "items": [
             "Les pastéis de nata encore tièdes", "Le miradouro de Santa Luzia", "Le fado à Mouraria"]},
         {"id": "b6", "type": "quote", "text": "Le voyage, c'est la vie en version intense.", "author": "Un inconnu croisé au port"},
         image("b7", 8, ""),
         {"id": "b8", "type": "location", "name": "Belém", "lat": 38.6916, "lng": -9.2160},
         {"id": "b9", "type": "divider"},
         {"id": "b10", "type": "text", "text": "Demain, cap sur Sintra."}]},
    {"id": uid("story/vagues"), "stepId": uid("nazare"), "title": "Le jour des grandes vagues", "coverMediaId": uid("photo/2"),
     "position": "a1", "createdAt": at(18, 21), "updatedAt": at(18, 22), "blocks": [
         {"id": "b1", "type": "text", "text": "On nous avait dit que ce n'était pas la saison. On est montés au phare quand même, pour la vue."},
         image("b2", 2, "Un point blanc dans l'écume"),
         {"id": "b3", "type": "text", "text": "Il a fallu dix minutes pour comprendre que ce point, là-bas, était quelqu'un. "
          "Autour de nous, plus personne ne parlait."},
         {"id": "b4", "type": "quote", "text": "Ici, on ne regarde pas la mer. C'est elle qui vous regarde.", "author": "Un pêcheur, sur le muret"},
         image("b5", 6, "La plage, vue du haut de la falaise")]},
]

trip_id = uid("voyage")
trip = {"id": trip_id, "title": "Lisbonne et la côte", "status": "COMPLETED", "createdAt": at(1, 9), "updatedAt": at(19, 20),
        "description": "Huit jours entre Lisbonne et l'océan, avec deux sacs et aucun programme après la première étape.",
        "visibility": "PRIVATE", "destination": lisbonne, "startDate": "2026-04-12", "endDate": "2026-04-19",
        "categories": "COUPLE,CULTURE", "coverMediaId": uid("photo/16")}


def by_id(items):
    return {x["id"]: x for x in sorted(items, key=lambda x: x["id"])}


snapshot = {"format": 1, "tripId": trip_id, "trip": by_id([trip]), "steps": by_id(steps), "stories": by_id(stories),
            "media": by_id(media.values()), "tracks": by_id([track]), "members": {}, "excursions": by_id(excursions)}
folders = {s["id"]: f"{i:02d} - {s['title']}" for i, s in enumerate(steps, 1)}
(OUT / "voyage.json").write_text(json.dumps(
    {"snapshot": snapshot, "uploads": uploads, "stepFolders": folders}, ensure_ascii=False, separators=(",", ":")))
print(f"{len(steps)} étapes, {len(excursions)} excursions, {len(stories)} récits, {len(uploads)} photos, "
      f"{len(points) // 4} points GPS sur {round((end - at(12, 14, 50)) / 60000)} min")
