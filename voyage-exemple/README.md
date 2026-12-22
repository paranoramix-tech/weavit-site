# Installer le voyage d'exemple

Écrit « Lisbonne et la côte » dans `Weavit/` du Google Drive choisi, comme le ferait l'app. Sert au compte de
test des examinateurs de Google Play.

- Des fichiers déposés à la main dans Drive ne marchent pas : avec `drive.file`, l'app ne voit que ceux créés par
  un client OAuth du projet Google de Weavit. D'où cette page, qui utilise le client « Web » du projet.
- Dans Google Cloud (Google Auth Platform › Clients › client Web), l'adresse du site doit être une « Origine
  JavaScript autorisée ». Tant que l'écran de consentement est « En test », le compte doit être un utilisateur test.
- Recommencer après une coupure n'envoie que ce qui manque. Sur un voyage déjà installé, `trip.json` est remis à zéro.
- `voyage.json` et `photos/` : refaits par `python3 outils/voyage_exemple.py <photos>`. Le format est celui de
  `TripSnapshotCodec` (weavit-app). Trace GPS : `outils/voyage_exemple_trace.json`, tirée des rues d'OpenStreetMap.
