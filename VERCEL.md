## Déploiement 100% gratuit sur Vercel (recommandé)

Ce projet est un **Next.js 14 + Prisma + PostgreSQL**.

## Recommandation (Neon vs Supabase)

### Mon choix pour CE projet: **Neon**

Pour un Next.js + Prisma sur **Vercel**, je recommande **Neon** car :

- **Très “fit” Vercel/Prisma**: l’usage standard est d’avoir une URL “pooled” pour l’app (`DATABASE_URL`) et une URL “direct” pour les migrations (`DIRECT_URL`), exactement ce qu’on a configuré dans `prisma/schema.prisma`.
- **Serverless-friendly**: Neon est conçu pour des workloads “burst” (typique Vercel) et limite les problèmes de connexions DB.
- **Plus simple si tu n’as besoin “que” de Postgres**: ici, Supabase n’apporte pas forcément de valeur si tu n’utilises pas Auth/Storage/Realtime Supabase.

### Quand choisir **Supabase** à la place

Choisis Supabase si tu veux **un produit tout-en-un** autour de Postgres, par exemple :

- **Auth** (Supabase Auth) au lieu de ton auth JWT maison
- **Storage** Supabase (au lieu de Cloudflare R2)
- **Realtime** / Edge Functions / dashboard très orienté “BaaS”

Dans ce repo, tu as déjà:
- Auth JWT + refresh tokens
- Stockage fichiers S3-compatible (R2)

Donc **Neon** est généralement le meilleur rapport simplicité/compatibilité.

### Architecture gratuite conseillée

- **Vercel (Free)**: hébergement Next.js + HTTPS + CDN.
- **PostgreSQL**: **Neon (Free)** *ou* **Supabase (Free)**.
- **Redis** (optionnel): **Upstash Redis (Free)**.
- **Stockage fichiers**: **Cloudflare R2** (S3-compatible) ou autre S3-compatible.

> Important: sur Vercel, les **workers BullMQ** ne peuvent pas tourner en continu gratuitement.
> Par défaut, ce repo met les queues en mode “noop” (voir `QUEUE_MODE`).

---

## 1) Base de données (Neon ou Supabase)

### À comprendre: `DATABASE_URL` vs `DIRECT_URL`

- **`DATABASE_URL`**: utilisée par l’application (requêtes runtime). Idéalement une URL **pooled** (pooler/PgBouncer).
- **`DIRECT_URL`**: utilisée par Prisma **pour les migrations** (`prisma migrate deploy`). Doit être une URL **directe** (sans pooler).

### Option A — Neon (souvent le plus simple avec Prisma + Vercel)

1. Crée un projet Neon et une base.
2. Dans Neon, récupère **les deux chaînes de connexion**:
   - **Pooled connection string** → mets-la dans `DATABASE_URL`
   - **Direct connection string** → mets-la dans `DIRECT_URL`
3. Vérifie que les URLs sont bien en `postgresql://...` (Postgres).
4. Dans Vercel, ajoute `DATABASE_URL` et `DIRECT_URL` (voir section 3).
5. Déploiement: le build Vercel exécute `prisma migrate deploy` automatiquement via `npm run vercel-build`.

### Option B — Supabase

1. Crée un projet Supabase.
2. Récupère:
   - **Connection string via pooler (PgBouncer)** (si proposé) → `DATABASE_URL`
   - **Connection string direct (host db)** → `DIRECT_URL`
3. Ajoute `DATABASE_URL` et `DIRECT_URL` dans Vercel.
4. Déploiement: idem, le build lance `prisma migrate deploy`.

### Initialisation DB (une seule fois)

Le premier déploiement crée les tables via migrations Prisma. Assure-toi d’avoir :

- un dossier `prisma/migrations/` commité (sinon `migrate deploy` n’a rien à appliquer)
- des secrets `JWT_SECRET` et `JWT_REFRESH_SECRET` (>= 32 caractères)

Si tu n’as pas encore de migrations, crée-les en local (sur ta machine) avec une DB de dev, puis commit `prisma/migrations/`.

---

## 2) Stockage fichiers (obligatoire sur Vercel)

Sur Vercel, le disque n’est pas persistant. Mets:

- `STORAGE_TYPE=s3`
- `S3_ENDPOINT`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, `S3_BUCKET`, `S3_PUBLIC_BASE_URL`

Cloudflare R2 marche très bien (S3-compatible).

### Notes importantes (R2/S3)

- `S3_PUBLIC_BASE_URL` doit pointer vers une URL **publique** du bucket (ou domaine custom) pour que les liens soient téléchargeables.
- Le code supporte maintenant `storagePath` en **URL**: quand `saveFile()` retourne une URL, `getFile()` la télécharge en HTTP(S).

---

## 3) Variables d’environnement Vercel

Dans Vercel → Project → Settings → Environment Variables:

- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_SECRET`
- `JWT_REFRESH_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `NEXT_PUBLIC_APP_URL` (ex: `https://ton-projet.vercel.app`)
- `STORAGE_TYPE` = `s3`
- `S3_ENDPOINT`
- `S3_ACCESS_KEY`
- `S3_SECRET_KEY`
- `S3_BUCKET`
- `S3_REGION` (optionnel)
- `S3_PUBLIC_BASE_URL`

Queues / Redis (optionnel):

- `QUEUE_MODE` = `noop` (par défaut) ou `bullmq`
- `REDIS_URL` (uniquement si `QUEUE_MODE=bullmq`)
- `NEXT_PUBLIC_ENABLE_WORKERS_INIT` = `false` (par défaut)

IA / email (optionnel):

- `OPENAI_API_KEY` ou `ANTHROPIC_API_KEY`
- `OPENAI_MODEL` (optionnel, défaut: `gpt-4o`)
- `ANTHROPIC_MODEL` (optionnel, défaut: `claude-sonnet-4-20250514`)
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM`

### Valeurs recommandées pour Vercel “free”

- `QUEUE_MODE=noop` (par défaut) : évite d’exiger Redis + workers permanents
- `NEXT_PUBLIC_ENABLE_WORKERS_INIT=false` (par défaut) : n’essaie pas de démarrer des workers côté client
- `STORAGE_TYPE=s3` : obligatoire, sinon uploads/PDF ne survivront pas en serverless

---

## 4) Réglages Vercel (Build)

Dans Vercel → Project → Settings → Build & Development Settings:

- **Build Command**: `npm run vercel-build`
- **Install Command**: `npm install` (ou `npm ci` si tu as un lock fiable)

Le script `vercel-build` exécute:

- `prisma migrate deploy`
- `npm run seed` (crée/met à jour l’utilisateur admin à partir de `ADMIN_EMAIL` / `ADMIN_PASSWORD`)
- `next build`

### Après le déploiement

- Va sur `/api/health` pour vérifier la DB + le stockage.
- Connecte-toi à l’admin `/ss91` avec `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

---

## 5) Domaine + Cloudflare (optionnel, gratuit)

Tu peux mettre ton domaine sur Cloudflare (free) et pointer vers Vercel.
Cloudflare te donne aussi du DNS, du cache et du WAF basique.

