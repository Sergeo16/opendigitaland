# 🚀 Guide de Déploiement sur Render

Guide complet pour déployer Prospects V2 sur Render.

## 📋 Prérequis

- Compte Render : https://render.com
- Repository GitHub/GitLab/Bitbucket
- 15-20 minutes

> 💡 **Note** : Ce guide est optimisé pour le plan **Professional** de Render, mais fonctionne aussi avec le plan gratuit (Hobby).

## 🎯 Architecture Recommandée

Render offre plusieurs services gratuits :
- **Web Service** : Application Next.js
- **PostgreSQL** : Base de données (gratuit avec limitations)
- **Redis** : Cache et queues (gratuit avec limitations)

## 📝 Étape 1 : Préparer le Repository

### 1.1 Créer le fichier `render.yaml`

Créez un fichier `render.yaml` à la racine du projet (déjà créé, voir ci-dessous).

### 1.2 Vérifier les fichiers nécessaires

Assurez-vous que ces fichiers existent :
- ✅ `package.json` - Configuration npm avec toutes les dépendances
- ✅ `Dockerfile` - (optionnel, Render peut builder automatiquement)
- ✅ `prisma/schema.prisma` - Schéma de base de données Prisma
- ✅ `.env.production.example` - Template des variables d'environnement

## 🚀 Étape 2 : Créer les Services sur Render

### Option A : Déploiement Automatique avec `render.yaml` (Recommandé)

1. **Connectez votre repository** sur Render
2. **Créez un nouveau "Blueprint"** (New > Blueprint)
3. **Sélectionnez votre repository**
4. Render détectera automatiquement `render.yaml` et créera tous les services
5. **Vérifiez les plans** : Le fichier `render.yaml` est configuré pour le plan **Starter** (recommandé pour production). Si vous voulez tester gratuitement, utilisez `render.yaml.free`

> ⚠️ **Note importante** : Si vous rencontrez une erreur lors de la création du Blueprint, assurez-vous que :
> - Le fichier `render.yaml` ne contient pas de commentaires inline (après les valeurs)
> - La syntaxe YAML est correcte (indentation avec espaces, pas de tabs)
> - Tous les champs requis sont présents

### Option B : Déploiement Manuel

#### 2.1 Créer PostgreSQL

1. Dashboard Render → **New +** → **PostgreSQL**
2. Configuration :
   - **Name** : `prospects-db`
   - **Database** : `prospects_v2`
   - **User** : (généré automatiquement)
   - **Region** : Choisissez le plus proche
   - **PostgreSQL Version** : 15 ou 16
   - **Plan** : 
     - **Free** : Gratuit, 1 GB fixe, expire après 30 jours (bon pour tester)
     - **Basic-1gb** : 1 CPU / 1 GB RAM, storage à partir de 10 GB (recommandé pour production)
     - **Basic-4gb** : 2 CPUs / 4 GB RAM, pour applications plus grandes
     - **Pro-4gb** : 1 CPU / 4 GB RAM, haute disponibilité disponible
3. Cliquez sur **Create Database**
4. **Notez les informations de connexion** (affichées après création)

#### 2.2 Créer Redis

1. Dashboard Render → **New +** → **Redis**
2. Configuration :
   - **Name** : `prospects-redis`
   - **Region** : Même région que PostgreSQL
   - **Plan** : 
     - **Free** : Gratuit mais limité à 25 MB (bon pour tester)
     - **Starter** ($7/mois) : 100 MB (recommandé pour production)
     - **Standard** ($15/mois) : 1 GB pour applications plus grandes
3. Cliquez sur **Create Redis**
4. **Notez l'URL Redis** (affichée après création)

#### 2.3 Créer le Web Service

1. Dashboard Render → **New +** → **Web Service**
2. **Connectez votre repository** GitHub/GitLab/Bitbucket
3. Configuration :
   - **Name** : `prospects-app`
   - **Region** : Même région que les autres services
   - **Branch** : `main` (ou votre branche de production)
   - **Root Directory** : `/` (laisser vide)
   - **Runtime** : `Node`
   - **Build Command** : 
     ```bash
     npm ci && npx prisma generate && npm run build
     ```
   - **Start Command** : 
     ```bash
     npx prisma migrate deploy && npm start
     ```
   - **Plan** : 
     - **Free** : Gratuit mais s'endort après inactivité (bon pour tester)
     - **Starter** ($7/mois) : Recommandé pour production (pas de spinning down)
     - **Standard** ($25/mois) : Pour plus de ressources

## 🔧 Étape 3 : Configurer les Variables d'Environnement

Dans votre Web Service, allez dans **Environment** et ajoutez :

### Variables OBLIGATOIRES

```env
# Base de données (utilisez la variable interne de Render)
DATABASE_URL=postgresql://user:password@host:5432/prospects_v2?schema=public
# OU utilisez la variable interne : postgres://...

# Redis (utilisez la variable interne de Render)
REDIS_URL=redis://default:password@host:6379
# OU utilisez la variable interne : redis://...

# Environnement
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://votre-app.onrender.com

# JWT Secrets (GÉNÉREZ DES SECRETS FORTS !)
JWT_SECRET=votre-secret-jwt-minimum-32-caracteres
JWT_REFRESH_SECRET=votre-secret-refresh-minimum-32-caracteres
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Admin
ADMIN_EMAIL=admin@votre-domaine.com
ADMIN_PASSWORD=ChangezCeMotDePasse123!@#

# Stockage
STORAGE_TYPE=local
```

### Variables OPTIONNELLES

```env
# IA - OpenAI
OPENAI_API_KEY=sk-votre-cle-api
OPENAI_MODEL=gpt-4o
AI_TEMPERATURE=0.7

# IA - Anthropic
ANTHROPIC_API_KEY=sk-ant-votre-cle-api
ANTHROPIC_MODEL=claude-sonnet-4-20250514

# Email SMTP
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=votre-cle-sendgrid
MAIL_FROM="Prospects App <no-reply@votre-domaine.com>"

# S3 (si vous utilisez S3 au lieu de local)
STORAGE_TYPE=s3
S3_ENDPOINT=https://s3.amazonaws.com
S3_ACCESS_KEY=votre-access-key
S3_SECRET_KEY=votre-secret-key
S3_BUCKET=prospects-uploads
S3_REGION=us-east-1
```

### 🔗 Utiliser les Variables Internes de Render

Render fournit automatiquement des variables pour PostgreSQL et Redis :

**Pour PostgreSQL :**
- Utilisez la variable `DATABASE_URL` fournie automatiquement
- OU créez une variable personnalisée en copiant la valeur depuis le dashboard PostgreSQL

**Pour Redis :**
- Utilisez la variable `REDIS_URL` fournie automatiquement
- OU créez une variable personnalisée en copiant la valeur depuis le dashboard Redis

**Astuce** : Dans l'onglet **Environment** de votre Web Service, vous pouvez voir les variables disponibles depuis les autres services.

## 🔐 Étape 4 : Générer les Secrets JWT

**IMPORTANT** : Ne jamais utiliser les secrets par défaut en production !

```bash
# Générer JWT_SECRET
openssl rand -base64 32

# Générer JWT_REFRESH_SECRET
openssl rand -base64 32
```

Copiez les résultats dans les variables d'environnement sur Render.

## 🚀 Étape 5 : Déployer

### Avec Blueprint (render.yaml)

1. Une fois le Blueprint créé, Render déploiera automatiquement tous les services
2. Attendez que tous les services soient "Live"
3. Votre application sera accessible à l'URL fournie

### Déploiement Manuel

1. Dans votre Web Service, cliquez sur **Manual Deploy** → **Deploy latest commit**
2. Surveillez les logs de déploiement
3. Une fois "Live", votre application est accessible

## ✅ Étape 6 : Vérifier le Déploiement

### 6.1 Vérifier les Logs

Dans votre Web Service, allez dans **Logs** et vérifiez :
- ✅ Build réussi
- ✅ Migrations Prisma exécutées
- ✅ Application démarrée sans erreur
- ✅ Connexion à PostgreSQL réussie
- ✅ Connexion à Redis réussie

### 6.2 Tester l'Application

1. **Page d'accueil** : `https://votre-app.onrender.com`
2. **Health check** : `https://votre-app.onrender.com/api/health`
3. **Formulaire** : Testez la soumission d'un besoin
4. **Admin** : Connectez-vous avec `ADMIN_EMAIL` et `ADMIN_PASSWORD`

### 6.3 Vérifier la Base de Données

1. Allez dans votre service PostgreSQL
2. Cliquez sur **Connect** → **psql**
3. Vérifiez que les tables existent :
   ```sql
   \dt
   ```

## 🔧 Configuration Avancée

### Custom Domain

1. Dans votre Web Service → **Settings** → **Custom Domains**
2. Ajoutez votre domaine
3. Configurez les DNS selon les instructions Render
4. Render gérera automatiquement le certificat SSL

### Auto-Deploy

Par défaut, Render déploie automatiquement à chaque push sur la branche configurée.

Pour désactiver :
- **Settings** → **Auto-Deploy** → Désactiver

### Environment Variables par Environnement

Vous pouvez créer plusieurs services (staging, production) avec des variables différentes.

## ⚠️ Limitations du Plan Gratuit

### Web Service
- **Spinning down** : Le service s'endort après 15 minutes d'inactivité
- **Cold start** : Premier démarrage peut prendre 30-60 secondes
- **Bandwidth** : 100 GB/mois
- **Build time** : 500 minutes/mois

### PostgreSQL (Free)
- **Max size** : 90 MB
- **Pas de backups automatiques**
- **Pas de haute disponibilité**

### Redis (Free)
- **Max memory** : 25 MB
- **Pas de persistence garantie**

## 💡 Solutions aux Limitations

### Éviter le Spinning Down

1. **Upgrade vers Starter** ($7/mois) - Pas de spinning down
2. **Utiliser un service de monitoring** qui ping votre app régulièrement
3. **Accepter le cold start** pour les projets personnels

### Backups PostgreSQL

1. **Upgrade vers Starter** ($7/mois) - Backups automatiques
2. **Backup manuel** : Utilisez `pg_dump` via un cron job externe
3. **Export régulier** : Via l'interface Render

### Stockage des Fichiers

Le plan gratuit a un stockage limité. Options :

1. **Upgrade vers Starter** - Plus de stockage
2. **Utiliser S3** : Configurez AWS S3, DigitalOcean Spaces, ou Cloudflare R2
3. **External storage** : Utilisez un service de stockage cloud

## 🔄 Mises à Jour

### Déploiement Automatique

Par défaut, Render déploie automatiquement à chaque push.

### Déploiement Manuel

1. **Manual Deploy** → **Deploy latest commit**
2. Ou **Manual Deploy** → **Deploy specific commit**

### Migrations de Base de Données

Les migrations s'exécutent automatiquement grâce à la commande :
```bash
npx prisma migrate deploy
```

Dans le **Start Command** de votre Web Service.

## 🐛 Dépannage

### L'application ne démarre pas

1. **Vérifiez les logs** dans l'onglet Logs
2. **Vérifiez les variables d'environnement** (toutes présentes ?)
3. **Vérifiez la connexion PostgreSQL** (DATABASE_URL correct ?)
4. **Vérifiez la connexion Redis** (REDIS_URL correct ?)

### Erreur "Database connection failed"

1. Vérifiez que PostgreSQL est "Available"
2. Vérifiez que DATABASE_URL est correct
3. Vérifiez que le service PostgreSQL est dans le même réseau

### Erreur "Redis connection failed"

1. Vérifiez que Redis est "Available"
2. Vérifiez que REDIS_URL est correct
3. Vérifiez que le service Redis est dans le même réseau

### Build échoue

1. Vérifiez les logs de build
2. Vérifiez que toutes les dépendances sont dans `package.json`
3. Vérifiez que `prisma generate` s'exécute correctement

### Cold Start trop long

1. C'est normal avec le plan gratuit
2. Upgrade vers Starter pour éviter le spinning down
3. Utilisez un service de monitoring pour garder l'app active

## 📊 Monitoring

### Logs

- **Real-time logs** : Disponibles dans l'onglet Logs
- **Log retention** : 7 jours (gratuit), 30 jours (Starter+)

### Métriques

- **Metrics** : Disponibles dans l'onglet Metrics
- **Uptime** : Surveillé automatiquement

## 💰 Coûts Estimés

### Plan Gratuit
- **Web Service** : Gratuit (avec limitations)
- **PostgreSQL** : Gratuit (90 MB max)
- **Redis** : Gratuit (25 MB max)
- **Total** : $0/mois

### Plan Starter (Recommandé pour Production)
- **Web Service** : $7/mois
- **PostgreSQL** : $7/mois
- **Redis** : $7/mois
- **Total** : ~$21/mois

## ✅ Checklist de Déploiement

- [ ] Repository connecté sur Render
- [ ] Services créés (Web Service, PostgreSQL, Redis)
- [ ] Variables d'environnement configurées
- [ ] Secrets JWT générés et configurés
- [ ] Build réussi
- [ ] Application "Live"
- [ ] Health check répond
- [ ] Formulaire testé
- [ ] Admin accessible
- [ ] Base de données vérifiée
- [ ] Custom domain configuré (optionnel)
- [ ] Backups configurés (si Starter+)

## 🎉 Félicitations !

Votre application est maintenant déployée sur Render !

**URL de votre application** : `https://votre-app.onrender.com`

---

## 📚 Ressources

- [Documentation Render](https://render.com/docs)
- [Guide Next.js sur Render](https://render.com/docs/deploy-nextjs)
- [Support Render](https://render.com/support)

## 🆘 Besoin d'Aide ?

1. Consultez les logs de déploiement
2. Vérifiez la [documentation Render](https://render.com/docs)
3. Contactez le [support Render](https://render.com/support)

