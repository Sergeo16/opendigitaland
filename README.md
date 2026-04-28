# 💎 Open Digital Land - Plateforme SaaS de Propositions sur Mesure

Plateforme web responsive et haut de gamme pour recueillir les besoins clients multimodaux et produire des propositions sur-mesure via IA.

---

## 🚀 DÉMARRAGE RAPIDE - UNE SEULE COMMANDE

### Pour lancer l'application complète (Docker requis) :

```bash
# macOS / Linux
./start.sh

# Windows
start.bat
```

**C'est tout !** Cette commande unique va :
- ✅ Démarrer PostgreSQL, Redis et l'application Next.js
- ✅ Exécuter les migrations de base de données
- ✅ Créer l'utilisateur admin
- ✅ Rendre l'application accessible sur le réseau local

**Accès :**
- Local : http://localhost:3000
- Réseau : http://VOTRE_IP:3000 (l'IP s'affiche au démarrage)

**Identifiants admin par défaut :**
- Email : `admin@test.com`
- Mot de passe : `Admin@123`

⚠️ **Changez ces identifiants en production !**

---

## 🚀 Stack Technique

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + DaisyUI
- **Base de données**: PostgreSQL + Prisma ORM
- **Cache/Queue**: Redis + BullMQ
- **Authentification**: JWT + Refresh Tokens (Argon2id)
- **Animations**: Framer Motion
- **UI Components**: Lucide React, React Toastify
- **PDF**: jsPDF

## 📋 Prérequis

### Option 1 : Installation classique
- Node.js 20+
- PostgreSQL 14+
- Redis 6+
- npm ou yarn

### Option 2 : Docker (Recommandé) 🐳
- Docker 20.10+
- Docker Compose 2.0+
- C'est tout ! Docker gère le reste.

## 🐳 Installation avec Docker (Recommandé)

### 🚀 Commande tout-en-un pour lancer avec accès réseau

**Pour démarrer l'application complète accessible sur le réseau local :**

#### Option 1 : Script automatique (Recommandé)

```bash
# macOS / Linux
./start.sh

# Windows
start.bat
```

#### Option 2 : Commande Docker directement

```bash
docker-compose -f docker-compose.network.yml up --build
```

Cette commande unique va :
- ✅ Construire les images Docker
- ✅ Démarrer PostgreSQL, Redis et l'application
- ✅ Exécuter les migrations de base de données
- ✅ Créer l'utilisateur admin
- ✅ Rendre l'application accessible sur **toutes les interfaces réseau** (0.0.0.0:3000)

### 📍 Accès réseau

Une fois lancé, l'application sera accessible :

- **Sur la machine locale** : http://localhost:3000
- **Sur le réseau local** : http://VOTRE_IP_LOCALE:3000

Pour trouver votre IP locale :

```bash
# macOS / Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
# Cherchez "Adresse IPv4" sous votre carte réseau
```

**Exemple** : Si votre IP est `192.168.1.100`, accédez à `http://192.168.1.100:3000` depuis n'importe quel appareil sur le même réseau.

### 📝 Configuration Docker

Les fichiers Docker sont pré-configurés avec :

- **PostgreSQL** : Port 5432 (interne au réseau Docker)
- **Redis** : Port 6379 (interne au réseau Docker)
- **Application** : Port 3000 (exposé sur 0.0.0.0 pour accès réseau)

### 🔧 Variables d'environnement Docker

Reportez-vous à la section « Variables d'environnement » plus bas pour un modèle complet `.env`. Placez-le à la racine avant de lancer Docker.

### 📦 Commandes Docker utiles

```bash
# 🚀 DÉMARRAGE PRINCIPAL (RECOMMANDÉ)
./start.sh              # macOS/Linux - Une seule commande pour tout lancer
start.bat               # Windows - Une seule commande pour tout lancer

# Démarrer en arrière-plan
docker-compose -f docker-compose.network.yml up -d

# Voir les logs
docker-compose -f docker-compose.network.yml logs -f

# Arrêter
docker-compose -f docker-compose.network.yml down

# Arrêter et supprimer les volumes (⚠️ supprime les données)
docker-compose -f docker-compose.network.yml down -v

# Rebuild complet
docker-compose -f docker-compose.network.yml up --build --force-recreate

# Accéder au shell du container app
docker exec -it prospects_app sh

# Voir les containers en cours
docker ps
```

### 🏭 Production avec Docker

Pour la production, utilisez :

```bash
docker-compose -f docker-compose.prod.yml up --build -d
```

Assurez-vous de configurer toutes les variables d'environnement dans `.env` avant.

### 📁 Volumes Docker

Les données sont persistées dans des volumes Docker :
- `postgres_data` : Base de données PostgreSQL
- `redis_data` : Cache Redis
- `uploads_data` : Fichiers uploadés

---

## 🛠️ Installation classique (sans Docker)

### 1. Cloner et installer les dépendances

```bash
npm install
```

### 2. Configuration de l'environnement

Copiez le fichier `.env.example` vers `.env` et configurez les variables :

```bash
cp .env.example .env
```

Éditez `.env` avec vos valeurs :

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/prospects_v2?schema=public"

# Redis
REDIS_URL="redis://localhost:6379"

# JWT (Générez des secrets forts en production !)
JWT_SECRET="votre-secret-jwt-min-32-caracteres"
JWT_REFRESH_SECRET="votre-secret-refresh-min-32-caracteres"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Admin (Changez en production !)
ADMIN_EMAIL="admin@opendigitalland.com"
ADMIN_PASSWORD="Admin123!@#"

# Storage
STORAGE_TYPE="local"
# Pour S3, configurez :
# S3_ENDPOINT="https://s3.amazonaws.com"
# S3_ACCESS_KEY="your-key"
# S3_SECRET_KEY="your-secret"
# S3_BUCKET="prospects"
# S3_REGION="us-east-1"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### 3. Base de données

Créez la base de données PostgreSQL :

```bash
createdb prospects_v2
```

Puis exécutez les migrations :

```bash
npx prisma migrate dev --name init
```

Générez le client Prisma :

```bash
npx prisma generate
```

### 4. Seed de la base de données

Créez l'admin et les données de démonstration :

```bash
npm run seed
```

### 5. Redis

Assurez-vous que Redis est démarré :

```bash
# macOS (Homebrew)
brew services start redis

# Linux
sudo systemctl start redis

# Docker
docker run -d -p 6379:6379 redis:7-alpine
```

### 6. Démarrer l'application

```bash
npm run dev
```

L'application sera accessible sur [http://localhost:3000](http://localhost:3000)

## 📁 Structure du Projet

```
prospects_v2/
├── prisma/
│   ├── schema.prisma          # Schéma de base de données
│   └── seed.ts                # Données initiales
├── src/
│   ├── app/                   # Pages Next.js (App Router)
│   │   ├── api/               # Endpoints API
│   │   ├── ss91/              # Zone admin
│   │   ├── submit/            # Formulaire public
│   │   └── page.tsx           # Page d'accueil
│   ├── components/            # Composants React
│   │   ├── admin/             # Composants admin
│   │   ├── Navbar.tsx         # Navbar publique
│   │   └── AdminNavbar.tsx    # Navbar admin
│   ├── context/               # Contextes React
│   │   └── ThemeProvider.tsx  # Gestion des thèmes
│   ├── hooks/                 # Hooks personnalisés
│   └── lib/                   # Utilitaires
│       ├── auth.ts            # Authentification JWT
│       ├── prisma.ts          # Client Prisma
│       ├── ai.ts              # Analyse IA
│       ├── pdf.ts             # Génération PDF
│       ├── queue.ts           # Workers Redis/BullMQ
│       └── storage.ts          # Stockage fichiers
├── public/
│   └── uploads/               # Fichiers uploadés
└── .env                       # Variables d'environnement
```

## 🎨 Thèmes DaisyUI

L'application supporte 6 thèmes :

- **dark** (par défaut)
- **retro**
- **cyberpunk**
- **valentine**
- **coffee**
- **business**

Le thème peut être changé via le sélecteur dans la navbar. La préférence est sauvegardée dans le localStorage.

## 🔐 Authentification Admin

L'admin est accessible via `/ss91` :

- **URL**: http://localhost:3000/ss91
- **Email**: Celui défini dans `ADMIN_EMAIL` (par défaut: `admin@opendigitalland.com`)
- **Mot de passe**: Celui défini dans `ADMIN_PASSWORD` (par défaut: `Admin123!@#`)

⚠️ **Changez ces identifiants en production !**

## 📝 Utilisation

### Formulaire Public

1. Accédez à `/submit`
2. Remplissez le formulaire en 4 étapes :
   - Informations de base (email, problème)
   - Détails (situation, solution, budget, délais)
   - Fichiers (images, audio, vidéo, croquis)
   - Validation
3. Soumettez le formulaire
4. Recevez un ID unique (utile pour suivi)
5. Un email de confirmation est envoyé (si SMTP configuré)
6. L'analyse IA est lancée automatiquement
7. Quand le PDF est prêt, un email de téléchargement est envoyé (si SMTP configuré)

### Zone Admin

1. Connectez-vous sur `/ss91/login`
2. Dashboard : Vue d'ensemble des besoins
3. Leads : Liste et détails de tous les besoins
4. Utilisateurs : Gestion des utilisateurs
5. Paramètres : Configuration (thème par défaut, etc.)

### Fonctionnalités Admin

- **Relancer l'analyse IA** : Pour un besoin spécifique
- **Générer PDF** : Créer le PDF de proposition
- **Voir le score de confiance** : Indicateur de qualité de l'analyse
- **Suivre les emails** : Les envois passent par la queue `email` (logs visibles si SMTP non configuré)
- **Exporter les données** : (À implémenter)

## 🔄 Workers Redis/BullMQ

Les workers traitent les tâches asynchrones :

- **OCR** : Extraction de texte depuis images/PDF
- **Transcription** : Conversion audio/vidéo en texte
- **Analyse IA** : Génération de la proposition
- **PDF** : Génération du document PDF
- **Email** : Envoi d'emails

Pour démarrer les workers en développement :

```bash
# Les workers sont automatiquement démarrés via l'endpoint /api/workers
# En production, exécutez-les dans un processus séparé
```

## 🧪 Développement

### Commandes disponibles

```bash
# Développement
npm run dev

# Build production
npm run build

# Démarrer en production
npm start

# Linter
npm run lint

# Prisma
npx prisma migrate dev      # Créer une migration
npx prisma generate          # Générer le client
npx prisma studio            # Interface graphique DB
npm run seed                 # Seed la base de données
```

### Variables d'environnement

Copiez ce modèle dans un fichier `.env` :

```
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Admin par défaut
ADMIN_EMAIL=admin@opendigitalland.com
ADMIN_PASSWORD=Admin123!@#

# JWT
JWT_SECRET=change-me-min-32-chars
JWT_REFRESH_SECRET=change-me-refresh-min-32-chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Base de données
DATABASE_URL=postgresql://prospects_user:prospects_password@localhost:5432/prospects_v2?schema=public

# Redis / BullMQ
REDIS_URL=redis://localhost:6379

# IA
AI_PROVIDER=mock              # mock | openai
OPENAI_API_KEY=               # clé si AI_PROVIDER=openai
OPENAI_MODEL=gpt-4o-mini      # modèle par défaut
OPENAI_BASE_URL=https://api.openai.com/v1
AI_TEMPERATURE=0.4

# Email (ex : SMTP Mailtrap/SendGrid sandbox gratuits)
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM="Open Digital Land <no-reply@opendigitalland.com>"
```

Notes :
- Laissez `AI_PROVIDER=mock` si vous n'avez pas de clé. Passez à `openai` dès que vous renseignez `OPENAI_API_KEY`.
- Pour tester les emails gratuitement : Mailtrap (sandbox SMTP), SendGrid sandbox, ou n'importe quel SMTP gratuit. Si les variables SMTP sont vides, l'app journalise simplement l'email au lieu de l'envoyer.

## 🚢 Déploiement en Production

> 📖 **Guides détaillés disponibles :**
> - **[PRODUCTION.md](./PRODUCTION.md)** - Guide complet de déploiement
> - **[HOSTING.md](./HOSTING.md)** - Comparaison des plateformes d'hébergement
> - **[RENDER.md](./RENDER.md)** - Guide spécifique pour Render (gratuit !)

### 🏆 Plateformes Recommandées (par ordre de mérite)

1. **🥇 Vercel** - Optimisé pour Next.js, déploiement ultra-rapide, CDN global
2. **🥈 Railway** - Tout-en-un (PostgreSQL + Redis + App), simple et efficace
3. **🥉 DigitalOcean App Platform** - Contrôle professionnel, fiabilité

Voir **[HOSTING.md](./HOSTING.md)** pour le classement complet et les détails.

### Option 1 : Docker (Recommandé)

#### Développement avec accès réseau

```bash
# Lancer avec accès réseau local
docker-compose -f docker-compose.network.yml up --build
```

#### Production

```bash
# 1. Configurez .env avec vos valeurs de production
# 2. Lancez en production
docker-compose -f docker-compose.prod.yml up --build -d

# Vérifier les logs
docker-compose -f docker-compose.prod.yml logs -f app
```

### Option 2 : Déploiement classique

#### Préparation

1. Configurez les variables d'environnement en production
2. Générez des secrets JWT forts (min 32 caractères)
3. Configurez PostgreSQL et Redis
4. Configurez le stockage S3 (ou gardez local)

#### Build

```bash
npm run build
npm start
```

#### Workers

En production, exécutez les workers dans un processus séparé ou via un service comme PM2 :

```bash
pm2 start src/workers/index.ts --name workers
```

#### Base de données

```bash
npx prisma migrate deploy
npm run seed
```

## 🔒 Sécurité

- ✅ Argon2id pour le hachage des mots de passe
- ✅ JWT avec tokens d'accès courts (15min) et refresh longs (7j)
- ✅ Cookies httpOnly et secure
- ✅ Protection CSRF
- ✅ Rate limiting (à implémenter)
- ✅ Audit logs
- ✅ Headers de sécurité (CSP, HSTS, etc.)

## 📊 Monitoring

- **Health check**: `/api/health`
- **Sentry**: Configurable via `SENTRY_DSN`

## 🐛 Dépannage

### Erreur de connexion à la base de données

Vérifiez que PostgreSQL est démarré et que `DATABASE_URL` est correct.

### Erreur Redis

Vérifiez que Redis est démarré et que `REDIS_URL` est correct.

### Erreur de build

```bash
rm -rf .next node_modules
npm install
npx prisma generate
npm run build
```

## 📚 Documentation

- **[Guide de démarrage rapide](./QUICKSTART.md)** - Une seule commande pour tout lancer
- **[Guide Docker complet](./DOCKER.md)** - Documentation détaillée Docker
- [Next.js](https://nextjs.org/docs)
- [Prisma](https://www.prisma.io/docs)
- [DaisyUI](https://daisyui.com/)
- [BullMQ](https://docs.bullmq.io/)

## 🔄 Commandes Git

### Synchroniser le dépôt distant avec le local

```bash
# Voir l'état des fichiers
git status

# Ajouter tous les fichiers modifiés
git add .

# Ou ajouter des fichiers spécifiques
git add README.md src/components/NeedForm.tsx

# Créer un commit avec un message
git commit -m "Description des modifications"

# Pousser les changements vers le dépôt distant
git push origin main

# Si la branche distante a des changements, les récupérer d'abord
git pull origin main

# Puis pousser vos changements
git push origin main
```

### Workflow complet

```bash
# 1. Récupérer les dernières modifications du dépôt distant
git pull origin main

# 2. Ajouter vos modifications
git add .

# 3. Créer un commit
git commit -m "Votre message de commit"

# 4. Pousser vers le dépôt distant
git push origin main
```

### Forcer la synchronisation (⚠️ Attention : écrase l'historique distant)

```bash
# ⚠️ Cette commande écrase l'historique du dépôt distant
# Utilisez uniquement si vous êtes sûr que le local est la source de vérité
git push origin main --force
```

### Voir les différences

```bash
# Voir les fichiers modifiés
git status

# Voir les différences détaillées
git diff

# Voir l'historique des commits
git log --oneline
```

**Pour récupérer les changements depuis GitHub :**
```bash
git pull origin main
```

**Pour remplacer complètement votre version locale par celle de GitHub :**

⚠️ **ATTENTION :** Cette opération va **écraser toutes vos modifications locales** non sauvegardées sur GitHub. Assurez-vous d'avoir sauvegardé ou commité vos changements importants avant de continuer.

**Méthode 1 : Reset complet (Recommandée si vous voulez vraiment tout écraser)**
```bash
# 1. Récupérer toutes les informations du dépôt distant
git fetch origin

# 2. Réinitialiser votre branche locale pour qu'elle corresponde exactement à la branche distante
git reset --hard origin/main

# 3. Nettoyer tous les fichiers non suivis (optionnel, mais recommandé)
git clean -fd
```

**Explication :**
- `git fetch origin` : Télécharge les dernières informations du dépôt distant sans modifier vos fichiers locaux
- `git reset --hard origin/main` : Réinitialise votre branche locale `main` pour qu'elle corresponde exactement à `origin/main`. **Toutes vos modifications locales non commitées seront perdues**
- `git clean -fd` : Supprime tous les fichiers et dossiers non suivis par Git (fichiers créés localement mais jamais ajoutés à Git)

**Méthode 2 : Checkout direct (Alternative simple)**
```bash
# 1. Récupérer les dernières informations
git fetch origin

# 2. Forcer le checkout de la branche distante
git checkout -f origin/main

# 3. Déplacer votre branche locale sur cette version
git branch -f main origin/main

# 4. Revenir sur votre branche locale
git checkout main
```

**Explication :**
- `git fetch origin` : Télécharge les informations du dépôt distant
- `git checkout -f origin/main` : Force le checkout de la version distante (ignore les modifications locales)
- `git branch -f main origin/main` : Force votre branche locale `main` à pointer vers `origin/main`
- `git checkout main` : Revenir sur votre branche locale (maintenant identique à la distante)

## 📄 Licence

Propriétaire - Tous droits réservés

## 👥 Support

Pour toute question ou problème, contactez l'équipe de développement.

---

**Développé par Open Digital Land**

