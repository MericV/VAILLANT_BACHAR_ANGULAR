# Rockstar Academy

[![▶ Regarder la vidéo de démonstration de Rockstar Academy sur YouTube](https://img.youtube.com/vi/CYBkeorLp8Y/maxresdefault.jpg)](https://www.youtube.com/watch?v=CYBkeorLp8Y)

**🎬 [Vidéo de démonstration sur YouTube](https://www.youtube.com/watch?v=CYBkeorLp8Y)** : cliquer sur l'image ci-dessus.

> Apprendre la guitare en jouant **ses propres morceaux** dans un jeu de rythme, seul ou en groupe.

**Auteurs :** Bilal BACHAR et Meric VAILLANT, M1 MIAGE SIRIS, UE Composants logiciels pour l'entreprise (Programmation Web).

---

## Le projet

Rockstar Academy part du portail « Guitar Practice Cloud » fourni pour les TP1 à TP3, une bibliothèque de morceaux personnels avec authentification. Nous l'avons prolongé en **jeu de rythme complet**, dans l'esprit de Guitar Hero et Fortnite Festival :

1. on importe ses backing tracks (MP3, WAV, OGG ou M4A) ;
2. l'application **génère automatiquement la partition** à partir du son ;
3. on joue au clavier pour gagner des points, des étoiles et une place au classement ;
4. les points achètent des avatars 3D et des scènes de concert ;
5. on joue en groupe, en direct, avec ses amis.

## Points originaux

- **Partitions générées à partir du son, sans fichier de notes.** Le morceau est décodé dans le navigateur (Web Audio API). Les attaques du signal (*onsets*) deviennent des notes, la hauteur mesurée par FFT choisit le couloir, et une note qui dure devient une note longue. Chaque instrument (lead, basse, batterie, chant) n'écoute que sa bande de fréquences, ce qui donne quatre partitions différentes pour un même morceau. Voir [`beatmap.ts`](frontend-starter/src/app/shared/utils/beatmap.ts).
- **Parties en direct synchronisées.** Le salon d'un groupe est poussé à tous les joueurs par **Server-Sent Events**. L'hôte lance la partie avec une heure de départ commune, corrigée du décalage d'horloge entre chaque navigateur et le serveur, et les scores du groupe défilent en direct. Voir [`live.js`](backend/src/live.js).
- **Une scène qui vit avec la musique.** Les décors sont rendus dans Blender en trois calques ; les basses et les aigus de la musique, analysés en temps réel, allument chacun un groupe de projecteurs.
- **3D au service de l'interface.** L'accueil fait défiler une guitare rendue dans Blender au rythme du scroll, et les avatars se manipulent en 3D dans le profil (three.js, chargé seulement quand on en a besoin).
- **Une piste de jeu dessinée à la main.** Le rendu en perspective dans un canvas est calé sur l'horloge audio, pour que les notes restent synchronisées avec la musique.

## Fonctionnalités

| Domaine | Ce qu'on peut faire |
|---|---|
| **Compte** | inscription, connexion, déconnexion automatique si le jeton expire, profil (nom, points, identifiant d'ami `#xxxx`, avatar 3D) |
| **Bibliothèque** | liste paginée côté serveur, recherche, tri, filtre par record, favoris, catalogue commun de pistes de base, import multiple par glisser-déposer avec barre de progression, pochette, modification, suppression avec confirmation |
| **Lecteur** | lecteur flottant avec égaliseur animé, vue plein écran, lecture authentifiée (`Blob` + `ObjectURL`) |
| **Jeu** | 4 instruments, 4 difficultés (4 ou 5 couloirs, accords), notes longues, combo, multiplicateur, Overdrive, étoiles de 0 à 5 |
| **Progression** | meilleur score par morceau, difficulté et instrument ; classement général ; boutique de 10 avatars 3D et de scènes de concert |
| **Multijoueur** | amis, groupes de 4 avec code d'invitation, salon façon Fortnite, parties synchronisées |

**Touches de jeu :** `A`/`Q`, `Z`/`W`, `E`, `R` et `T` pour les couloirs (AZERTY ou QWERTY), `Espace` pour l'Overdrive, `Échap` pour quitter.

## Stack et architecture

```text
Angular 22 ─ composant → service → HttpClient → intercepteur JWT ─┐
                                                                  │ proxy /api
Express 5 ─ routes → middleware JWT → Mongoose → MongoDB Atlas  ◄─┘
            └→ Multer → fichiers audio sur disque     └→ Server-Sent Events (parties en direct)
```

- **Frontend :** Angular 22 (composants standalone, Signals, `input()` / `output()`, `inject()`, `@if` / `@for`), Angular Material, three.js, Web Audio API, Vitest.
- **Backend :** Node.js, Express 5, Mongoose 9, Multer, JWT (`jsonwebtoken`, `bcryptjs`), `node:test`.
- **Sécurité :** le backend vérifie le JWT et le propriétaire de chaque ressource ; les guards Angular ne font que du confort de navigation. Aucun secret n'est versionné.

## Qui a fait quoi

| Bilal BACHAR : le jeu | Meric VAILLANT : la plateforme |
|---|---|
| Génération des partitions depuis le son (FFT, 4 instruments, 4 difficultés) | Authentification, profil, intercepteur JWT |
| Partie jouable : piste en perspective, combo, étoiles, Overdrive | Bibliothèque : pagination, recherche, favoris, upload, lecteur, suppression |
| Lumières de scène qui réagissent à la musique | Multijoueur : amis, groupes, parties en direct (Server-Sent Events) |
| Scores, classement général, boutique et points | 3D et design : rendus Blender, avatars three.js, interface en verre |
| | Tests automatisés, documentation, audit et sécurité |

Le détail, mission par mission, avec l'usage de l'IA, est dans le [rapport](docs/RAPPORT_IA_MODELE.md).

## Lancer le projet

Prérequis : Node.js 22 ou plus récent, Git, et un cluster MongoDB Atlas (voir [docs/ATLAS_SETUP.md](docs/ATLAS_SETUP.md)).

```bash
# Terminal 1 : API sur http://localhost:3000
cd backend
cp .env.example .env      # renseigner MONGODB_URI et JWT_SECRET
npm install && npm start

# Terminal 2 : application sur http://localhost:4200
cd frontend-starter
npm install && npm start
```

Compte de démonstration : `demo@example.com` / `Demo1234!`.

## Tests

```bash
cd frontend-starter && npm test && npm run build
cd backend && npm test
```

206 tests (154 frontend, 52 backend), tous au vert. Aucun test n'a besoin du backend ni de MongoDB : les appels HTTP sont simulés avec `HttpTestingController`.

## Documentation

- [docs/RAPPORT_IA_MODELE.md](docs/RAPPORT_IA_MODELE.md) : rapport du projet et de l'usage de l'IA.
- [API_CONTRACT.md](API_CONTRACT.md) : toutes les routes de l'API.
- [docs/DOCTRINE.md](docs/DOCTRINE.md) : règles d'architecture, de sécurité et de tests.
- [docs/sujets/](docs/sujets/) et [docs/preuves/](docs/preuves/) : sujets des TP1 à TP3 et captures Network.
- [docs/CREDITS.md](docs/CREDITS.md) : crédits des modèles 3D et des textures.
