# Installer les voyages d'exemple

Écrit les voyages cochés dans `Weavit/` du Google Drive choisi, comme le ferait l'app. Sert au compte de test
des examinateurs de Google Play.

- Des fichiers déposés à la main dans Drive ne marchent pas : avec `drive.file`, l'app ne voit que ceux créés par
  un client OAuth du projet Google de Weavit. D'où cette page, qui utilise le client « Web » du projet.
- Dans Google Cloud (Google Auth Platform › Clients › client Web), l'adresse du site doit être une « Origine
  JavaScript autorisée ». Tant que l'écran de consentement est « En test », le compte doit être un utilisateur test.
- Recommencer après une coupure n'envoie que ce qui manque. Sur un voyage déjà installé, `trip.json` est remis à zéro.
- `voyages/<nom>.json` et `photos/<nom>/` : refaits par `python3 outils/voyage_exemple.py <photos> [nom…]`, où
  `<photos>/<nom>/` contient les originaux. Le format est celui de `TripSnapshotCodec` (weavit-app).
- Ajouter un voyage : `outils/voyages/<nom>.py`, sa trace GPS `<nom>-trace.json` ou `<nom>-trace-<balade>.json` (tirée des chemins
  d'OpenStreetMap), puis une ligne dans `TRIPS` (`installer.js`) et les crédits des photos.
