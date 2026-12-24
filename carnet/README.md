# Lecture d'un carnet partagé

Page fixe, sans étape de compilation ; un seul relais de secours côté serveur (voir 1). Lien : `carnet/#t=<voyage>&o=<publication Drive>&k=<clé>`.
Tout ce qui suit `#` reste dans le navigateur : ni l'hébergeur ni Google ne reçoivent la clé.

1. La page lit la publication chiffrée dans le Drive du propriétaire (clé API, sans compte).
   Elle garde dans le navigateur des copies chiffrées de ce qu'elle a lu : Google bloque les lectures trop nombreuses.
   Drive est interrogé avant chaque affichage ; un lien désactivé vide ses copies à l'ouverture suivante.
   Si Google refuse quand même, la page passe par le relais `functions/api/carnet/[id].js`, qui ne voit que du chiffré.
2. Elle la déchiffre (AES-256-GCM, format `WVT1` de `TripCipher` dans weavit-app) et affiche le voyage.
3. Chaque photo a ses copies chiffrées avec la même clé : `webThumbId` et `webDisplayId` du média.
   Un média sans ces champs n'est pas encore copié : la page dit combien de photos arrivent encore.
4. La carte (`route.js`, `map.js`) sépare le réalisé du prévu selon les dates et le statut des excursions, au jour du
   lecteur. `routes` (tracés routés par jambe, polyline) vient de l'app ; sans lui, la ligne est directe.
5. Dans chaque étape, `moments.js` range photos, excursions et récits par date : trace GPS ou première photo d'une
   excursion, première photo d'un récit. Sans heure connue, une excursion compte à midi, heure du lieu.
   Une étape racontée montre ses récits ouverts ; les photos et excursions qu'ils ne citent pas sont repliées dessous.
6. Publication supprimée (réponse 404) : « Ce carnet n'est plus partagé ». La page revérifie toutes les 5 minutes
   et à chaque retour sur l'onglet, puis efface ce qui était affiché.

- `config.js` : clé API Drive (à limiter à l'API Drive et à l'adresse du site) et adresse Play Store.
- `vendor/` : MapLibre GL JS 6.23.1, servi ici pour n'appeler aucun CDN. Carte : OpenFreeMap.
- `exemple/` : carnet fictif, refait par `python3 outils/exemple.py <photos>`. Essai local :
  `python3 -m http.server` puis `/carnet/#t=exemple-portugal&o=exemple&k=V2Vhdml0LWNhcm5ldC1kLWV4ZW1wbGUtcHVibGljISE`.

Cloudflare Pages : relier ce dépôt, aucun outil de compilation, dossier de sortie `/`.
