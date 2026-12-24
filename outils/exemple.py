#!/usr/bin/env python3
"""Fabrique le carnet d'exemple (carnet/exemple/*.bin), chiffré comme le fait l'app (TripCipher).

Usage : python3 outils/exemple.py <dossier des photos>   (pip install pillow cryptography)
La clé est publique : elle ne protège que ce carnet fictif. Photos : voir carnet/exemple/CREDITS.md.
"""
import io
import json
import os
import pathlib
import sys

from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from PIL import Image, ImageOps
import base64

TRIP = "exemple-portugal"
KEY = "V2Vhdml0LWNhcm5ldC1kLWV4ZW1wbGUtcHVibGljISE"
OUT = pathlib.Path(__file__).parent.parent / "carnet" / "exemple"
photos = pathlib.Path(sys.argv[1])
aes = AESGCM(base64.urlsafe_b64decode(KEY + "="))


def write(name, data):
    nonce = os.urandom(12)
    (OUT / f"{name}.bin").write_bytes(b"WVT1" + nonce + aes.encrypt(nonce, data, TRIP.encode()))


def jpeg(image, size):
    copy = image.copy()
    copy.thumbnail((size, size), Image.LANCZOS)
    out = io.BytesIO()
    copy.save(out, "JPEG", quality=82, progressive=True)
    return out.getvalue(), copy.size


def place(name, lat, lng):
    return {"displayName": f"{name}, Portugal", "label": name, "lat": lat, "lng": lng, "country": "Portugal", "countryCode": "PT"}


media = {}


def photo(file, step, taken, excursion=None):
    mid = f"photo-{file}"
    image = ImageOps.exif_transpose(Image.open(photos / f"{file}.jpg")).convert("RGB")
    large, (w, h) = jpeg(image, 1280)
    write(f"{mid}-grande", large)
    write(f"{mid}-petite", jpeg(image, 480)[0])
    media[mid] = {"id": mid, "stepId": step, "type": "PHOTO", "mimeType": "image/jpeg", "takenAt": taken,
                  "width": w, "height": h, "webDisplayId": f"{mid}-grande", "webThumbId": f"{mid}-petite"}
    if excursion:
        media[mid]["excursionId"] = excursion


def step(sid, position, title, start, end, places, text, mode=None):
    s = {"id": sid, "position": position, "title": title, "startDate": start, "endDate": end, "description": text,
         "destinations": [{"id": f"{sid}-{i}", "position": i, "place": p} for i, p in enumerate(places)]}
    if mode:
        s["transportFromPrevious"] = mode
    return s


OUT.mkdir(exist_ok=True)
for old in OUT.glob("*.bin"):
    old.unlink()

photo(16, "lisbonne", 1)
photo(14, "lisbonne", 2)
photo(5, "lisbonne", 5)
photo(0, "lisbonne", 3, "belem")
photo(8, "lisbonne", 4, "belem")
photo(1, "sintra", 6)
photo(2, "nazare", 7)
photo(6, "nazare", 8)
photo(3, "nazare", 9)

steps = [
    step("lisbonne", "a", "Lisbonne", "2026-05-09", "2026-05-12", [place("Lisbonne", 38.7139, -9.1394)],
         "Quatre jours à monter et descendre les collines. On a vite arrêté de regarder le plan : il suffit de suivre les rails du tram."),
    step("sintra", "b", "Sintra", "2026-05-13", "2026-05-14", [place("Sintra", 38.7876, -9.3906)],
         "Le palais de Pena sort de la brume vers dix heures, d'un coup. Arriver tôt, vraiment.", "TRAIN"),
    step("nazare", "c", "Nazaré", "2026-05-15", "2026-05-17", [place("Nazaré", 39.6012, -9.0701)],
         "Le phare, le vent, et l'océan qui fait un bruit de train.", "CAR"),
]
view = {
    "format": 1,
    "tripId": TRIP,
    "trip": {TRIP: {
        "id": TRIP, "title": "Portugal, de tram en vagues", "status": "COMPLETED", "startDate": "2026-05-09",
        "endDate": "2026-05-17", "coverMediaId": "photo-1", "destination": place("Portugal", 39.5, -8.0),
        "description": "Neuf jours entre Lisbonne et l'océan, avec deux sacs et aucun programme après la première étape.",
    }},
    "steps": {s["id"]: s for s in steps},
    "stories": {"tram": {
        "id": "tram", "stepId": "lisbonne", "title": "Lisbonne", "position": "a",
        "blocks": [
            {"id": "1", "type": "heading", "text": "Samedi matin"},
            {"id": "2", "type": "text", "text": "On a posé les sacs et pris le premier tram, sans regarder où il allait."},
            {"id": "3", "type": "image", "media": "photo-16", "caption": ""},
            {"id": "4", "type": "excursion", "excursion": "belem"},
        ],
    }, "vagues": {
        "id": "vagues", "stepId": "nazare", "title": "Le jour des grandes vagues", "coverMediaId": "photo-2", "position": "a",
        "blocks": [
            {"id": "1", "type": "text", "text": "On nous avait dit que ce n'était pas la saison. On est montés au phare quand même, pour la vue."},
            {"id": "2", "type": "image", "media": "photo-6", "caption": "La plage, vue du haut de la falaise"},
            {"id": "3", "type": "heading", "text": "Un point blanc dans l'écume"},
            {"id": "4", "type": "text", "text": "Il a fallu dix minutes pour comprendre que ce point, là-bas, était quelqu'un. Autour de nous, plus personne ne parlait."},
            {"id": "5", "type": "quote", "text": "Ici, on ne regarde pas la mer. C'est elle qui vous regarde.", "author": "Un pêcheur, sur le muret"},
            {"id": "6", "type": "image", "media": "photo-3", "caption": ""},
            {"id": "7", "type": "location", "name": "Phare de Nazaré", "lat": 39.6047, "lng": -9.0853},
            {"id": "8", "type": "divider"},
            {"id": "9", "type": "text", "text": "Au retour, on a pris le funiculaire. Les genoux tremblaient encore un peu."},
        ],
    }},
    "media": media,
    "tracks": {},
    "excursions": {"belem": {
        "id": "belem", "stepId": "lisbonne", "position": "a", "title": "Après-midi à Belém", "activity": "VISIT", "status": "DONE",
        "date": "2026-05-11", "places": [place("Belém", 38.6916, -9.2160)],
        "notes": "La tour à marée basse, puis deux pastéis encore tièdes. Puis deux autres.",
    }},
}
write("exemple", json.dumps(view, ensure_ascii=False).encode())
print(f"carnet/#t={TRIP}&o=exemple&k={KEY}")
