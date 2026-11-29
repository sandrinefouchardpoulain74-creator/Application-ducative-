# Serveur de synchronisation (facultatif)

Ce petit serveur permet de **synchroniser ta progression entre tes appareils** (point 13) et les **défis entre amis** (point 14). Il est **facultatif** : l'appli marche très bien sans. Si tu ne le déploies pas, ces deux fonctions restent simplement désactivées.

## Ce que le serveur voit (et ne voit pas)

- Il ne stocke que des **blobs chiffrés** et des **codes temporaires**.
- Il ne reçoit **jamais** ta clé secrète, ton nom, ni la moindre donnée scolaire ou Pronote.
- Chaque blob de progression est rangé sous un identifiant = **SHA-256 de ta clé** ; sans la clé (jamais transmise), il est illisible.

## Déployer (gratuit, ~5 minutes)

1. Crée un compte sur **Cloudflare** (gratuit) et installe l'outil `wrangler` :
   ```
   npm install -g wrangler
   wrangler login
   ```
2. Crée un espace de stockage **KV** :
   ```
   wrangler kv namespace create SYNC
   ```
   Note l'`id` renvoyé.
3. Dans ce dossier `server/`, crée un fichier `wrangler.toml` :
   ```toml
   name = "appli-educative-sync"
   main = "worker.js"
   compatibility_date = "2024-11-01"

   [[kv_namespaces]]
   binding = "SYNC"
   id = "COLLE_ICI_L_ID_DU_KV"
   ```
4. Déploie :
   ```
   wrangler deploy
   ```
   Wrangler affiche l'URL de ton Worker, par exemple `https://appli-educative-sync.ton-compte.workers.dev`.
5. Dans l'appli : **Réglages › Synchronisation**, colle cette URL, puis active la synchro et lie tes appareils (QR code ou code à 6 chiffres).

## Points de terminaison

- `PUT/GET/DELETE /b/<id>` — blob de progression chiffré (`id` = 64 caractères hexadécimaux).
- `POST /p` puis `GET /p/<code>` — appairage par code à 6 chiffres (la clé y est **chiffrée par le code**, entrée à usage unique, expire en 10 min).
- `PUT/GET/DELETE /f/<codeAmi>` — défis et scores partagés (point 14) : seulement pseudo + score + défi.

Tu peux tout effacer côté serveur depuis l'appli (« Effacer mes données du serveur ») ou supprimer le Worker/KV depuis Cloudflare.
