# 🚀 Guide de Déploiement en Production

Ce guide vous accompagne pour déployer Prospects V2 en production de manière sécurisée et optimale.

## 📋 Checklist Pré-Déploiement

### ✅ Sécurité
- [ ] Tous les secrets JWT ont été générés (minimum 32 caractères)
- [ ] Les mots de passe admin par défaut ont été changés
- [ ] HTTPS est configuré (certificat SSL)
- [ ] Les variables d'environnement sensibles ne sont pas dans le code
- [ ] `.env` est dans `.gitignore`

### ✅ Base de Données
- [ ] Base de données PostgreSQL créée et accessible
- [ ] Migrations Prisma exécutées (`prisma migrate deploy`)
- [ ] Backup automatique configuré
- [ ] Connexion SSL activée si disponible

### ✅ Infrastructure
- [ ] Redis configuré et accessible
- [ ] Service de stockage (S3 ou équivalent) configuré
- [ ] Service d'email SMTP configuré
- [ ] Domaine et DNS configurés

### ✅ Monitoring
- [ ] Logs configurés et accessibles
- [ ] Monitoring d'erreurs (Sentry, etc.) configuré
- [ ] Alertes configurées

## 🔧 Configuration

### 1. Variables d'Environnement

Copiez `.env.production.example` vers `.env` et configurez toutes les variables :

```bash
cp .env.production.example .env
```

**Variables OBLIGATOIRES :**
- `DATABASE_URL` - Connexion PostgreSQL
- `REDIS_URL` - Connexion Redis
- `JWT_SECRET` - Secret JWT (générez avec `openssl rand -base64 32`)
- `JWT_REFRESH_SECRET` - Secret refresh token
- `ADMIN_EMAIL` - Email de l'admin
- `ADMIN_PASSWORD` - Mot de passe admin (fort !)
- `NEXT_PUBLIC_APP_URL` - URL publique de l'application

**Variables RECOMMANDÉES :**
- `OPENAI_API_KEY` ou `ANTHROPIC_API_KEY` - Pour l'IA
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` - Pour les emails
- `STORAGE_TYPE=s3` + credentials S3 - Pour le stockage cloud

### 2. Génération des Secrets

```bash
# Générer un secret JWT
openssl rand -base64 32

# Générer un secret refresh
openssl rand -base64 32
```

### 3. Base de Données

#### Option A : Service Hébergé (Recommandé)
- **Supabase** : PostgreSQL gratuit jusqu'à 500MB
- **Railway** : PostgreSQL inclus
- **Neon** : PostgreSQL serverless
- **AWS RDS** : Pour les grandes échelles

#### Option B : VPS/Serveur Dédié
```bash
# Créer la base de données
createdb prospects_v2

# Exécuter les migrations
npx prisma migrate deploy
```

### 4. Redis

#### Option A : Service Hébergé (Recommandé)
- **Upstash** : Redis serverless, gratuit jusqu'à 10K commandes/jour
- **Redis Cloud** : Gratuit jusqu'à 30MB
- **Railway** : Redis inclus

#### Option B : VPS/Serveur Dédié
```bash
# Installer Redis
sudo apt-get install redis-server

# Démarrer Redis
sudo systemctl start redis
```

## 🐳 Déploiement avec Docker (Recommandé)

### Préparation

1. Configurez `.env` avec toutes les variables
2. Assurez-vous que Docker et Docker Compose sont installés

### Déploiement

```bash
# Build et démarrage en production
docker-compose -f docker-compose.prod.yml up --build -d

# Vérifier les logs
docker-compose -f docker-compose.prod.yml logs -f app

# Vérifier le statut
docker-compose -f docker-compose.prod.yml ps
```

### Commandes Utiles

```bash
# Arrêter
docker-compose -f docker-compose.prod.yml down

# Redémarrer
docker-compose -f docker-compose.prod.yml restart

# Mettre à jour
git pull
docker-compose -f docker-compose.prod.yml up --build -d

# Voir les logs
docker-compose -f docker-compose.prod.yml logs -f
```

## 🌐 Déploiement Sans Docker

### Prérequis
- Node.js 20+
- PostgreSQL 14+
- Redis 6+

### Étapes

```bash
# 1. Installer les dépendances
npm ci --production

# 2. Générer Prisma Client
npx prisma generate

# 3. Exécuter les migrations
npx prisma migrate deploy

# 4. Build de l'application
npm run build

# 5. Démarrer en production
npm start
```

### Avec PM2 (Recommandé)

```bash
# Installer PM2
npm install -g pm2

# Démarrer l'application
pm2 start npm --name "prospects-v2" -- start

# Sauvegarder la configuration
pm2 save

# Configurer le démarrage automatique
pm2 startup
```

## 🔒 Sécurité

### 1. HTTPS/SSL

**Obligatoire en production !** Options :

- **Let's Encrypt** (gratuit) avec Certbot
- **Cloudflare** (gratuit) - proxy avec SSL
- Certificat SSL payant de votre hébergeur

### 2. Headers de Sécurité

L'application inclut déjà des headers de sécurité dans `next.config.js`. Vérifiez qu'ils sont actifs.

### 3. Rate Limiting

Configurez un rate limiter au niveau du reverse proxy (Nginx, Cloudflare, etc.).

### 4. Firewall

Bloquez tous les ports sauf :
- 80 (HTTP) → rediriger vers 443
- 443 (HTTPS)
- 22 (SSH) - uniquement depuis IPs autorisées

## 📊 Monitoring

### 1. Logs

```bash
# Docker
docker-compose -f docker-compose.prod.yml logs -f

# PM2
pm2 logs prospects-v2
```

### 2. Santé de l'Application

L'endpoint `/api/health` est disponible pour vérifier l'état de l'application.

### 3. Sentry (Optionnel)

Ajoutez Sentry pour le tracking d'erreurs :

```bash
npm install @sentry/nextjs
```

## 🔄 Mises à Jour

### Processus de Mise à Jour

```bash
# 1. Sauvegarder la base de données
pg_dump prospects_v2 > backup-$(date +%Y%m%d).sql

# 2. Pull du code
git pull origin main

# 3. Mettre à jour les dépendances
npm ci

# 4. Exécuter les migrations
npx prisma migrate deploy

# 5. Rebuild (Docker)
docker-compose -f docker-compose.prod.yml up --build -d

# OU Rebuild (sans Docker)
npm run build
pm2 restart prospects-v2
```

## 💾 Backups

### Base de Données

```bash
# Backup manuel
pg_dump prospects_v2 > backup-$(date +%Y%m%d-%H%M%S).sql

# Backup automatique (cron)
0 2 * * * pg_dump prospects_v2 > /backups/prospects-$(date +\%Y\%m\%d).sql
```

### Fichiers Uploadés

Si vous utilisez le stockage local, sauvegardez régulièrement `/app/public/uploads`.

Avec S3, les backups sont automatiques.

## 🚨 Dépannage

### L'application ne démarre pas

1. Vérifiez les logs : `docker-compose logs app`
2. Vérifiez les variables d'environnement
3. Vérifiez la connexion à la base de données
4. Vérifiez la connexion à Redis

### Erreurs de base de données

```bash
# Vérifier la connexion
psql $DATABASE_URL

# Réexécuter les migrations
npx prisma migrate deploy
```

### Erreurs Redis

```bash
# Vérifier la connexion
redis-cli -u $REDIS_URL ping
```

## 📞 Support

En cas de problème, consultez :
- Les logs de l'application
- Les logs du serveur
- La documentation de votre plateforme d'hébergement
