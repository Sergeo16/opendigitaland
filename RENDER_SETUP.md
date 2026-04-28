# 🚀 Configuration Render - Plan Professional

Guide de configuration spécifique pour votre compte Render Professional.

## 📊 Informations de votre Compte

- **Workspace ID** : `tea-d4eqi78gjchc73fmjj90`
- **Plan** : Professional ($19/mois par utilisateur)
- **Email** : sergeo161616@gmail.com
- **Build Pipeline** : Starter ($5 / 1,000 min, 500 min gratuits/mois)
- **Bandwidth inclus** : 500 GB/mois
- **Pipeline minutes inclus** : 500 min/mois

## ✅ Avantages de votre Plan Professional

Avec le plan Professional, vous bénéficiez de :
- ✅ **500 GB de bandwidth inclus** (vs 100 GB pour Hobby)
- ✅ **500 minutes de pipeline gratuits/mois**
- ✅ **Pas de spinning down** pour les services Starter+
- ✅ **Support chat** (vs email uniquement pour Hobby)
- ✅ **Environnements de preview** pour tester avant production
- ✅ **10 membres d'équipe** inclus

## 🎯 Configuration Recommandée

### Option 1 : Production (Recommandé)

**Coût estimé** : ~$21/mois
- Web Service : **Starter** ($7/mois) - Pas de spinning down
- PostgreSQL : **Starter** ($7/mois) - 1 GB, backups automatiques
- Redis : **Starter** ($7/mois) - 100 MB

**Avantages** :
- ✅ Application toujours disponible (pas de cold start)
- ✅ Backups automatiques de la base de données
- ✅ Plus de mémoire pour Redis
- ✅ Performance optimale

### Option 2 : Économique (Pour tester)

**Coût estimé** : $0/mois (gratuit)
- Web Service : **Free** - S'endort après 15 min d'inactivité
- PostgreSQL : **Free** - 90 MB max
- Redis : **Free** - 25 MB max

**Avantages** :
- ✅ Gratuit
- ✅ Parfait pour tester et développer

**Inconvénients** :
- ⚠️ Cold start de 30-60 secondes après inactivité
- ⚠️ Limitations de stockage

## 📝 Fichiers de Configuration

### Pour Production (Plan Starter)

Utilisez le fichier **`render.yaml`** (déjà configuré) :
- Tous les services en plan **Starter**
- Optimisé pour la production
- Pas de spinning down

### Pour Tester (Plan Gratuit)

Utilisez le fichier **`render.yaml.free`** :
- Tous les services en plan **Free**
- Parfait pour tester avant de passer en production

**Pour utiliser la version gratuite** :
```bash
cp render.yaml.free render.yaml
# Puis déployez sur Render
```

## 🚀 Déploiement

### Étape 1 : Créer le Blueprint

1. Allez sur https://dashboard.render.com
2. Cliquez sur **New +** → **Blueprint**
3. Connectez votre repository GitHub/GitLab/Bitbucket
4. Render détectera automatiquement `render.yaml`

### Étape 2 : Vérifier les Services

Render créera automatiquement :
- ✅ `prospects-app` (Web Service)
- ✅ `prospects-db` (PostgreSQL)
- ✅ `prospects-redis` (Redis)

### Étape 3 : Configurer les Variables d'Environnement

Dans le service `prospects-app`, ajoutez ces variables dans **Environment** :

#### Variables OBLIGATOIRES

```env
# Générer avec: openssl rand -base64 32
JWT_SECRET=votre-secret-jwt-minimum-32-caracteres
JWT_REFRESH_SECRET=votre-secret-refresh-minimum-32-caracteres

JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

ADMIN_EMAIL=sergeo161616@gmail.com
ADMIN_PASSWORD=ChangezCeMotDePasse123!@#

NODE_ENV=production
```

> 💡 **Note** : `DATABASE_URL` et `REDIS_URL` sont automatiquement configurés par Render grâce au `render.yaml`.

#### Variables OPTIONNELLES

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

# Stockage des images/vidéos (IMPORTANT en production)
# En local, les fichiers sont sauvegardés sur le disque. Sur Render, le disque est
# éphémère : les images téléversées disparaissent au redéploiement et ne s'affichent pas.
# → En production, configurez S3 ou R2 pour que les images s'affichent.
#
# --- Coûts (optique réduction des coûts) ---
#
# CLOUDFLARE R2 (recommandé pour rester à 0 €) :
#   • Gratuit chaque mois : 10 Go stockage + 1 M écritures + 10 M lectures.
#   • Egress (bandwidth) : GRATUIT illimité.
#   • Pour un portfolio avec quelques dizaines d'images/vidéos : en général 0 €/mois.
#   • Au-delà : ~0,015 $/Go-mois, ~4,50 $/million d'écritures.
#
# AWS S3 :
#   • Nouveaux comptes : crédits Free Tier (ex. 200 $) utilisables 6–12 mois.
#   • Après Free Tier : stockage ~0,023 $/Go, egress facturé (coût si beaucoup de vues).
#
# En résumé : pour minimiser les coûts, privilégier Cloudflare R2 (API S3 compatible).
# Guide pas à pas : voir CLOUDFLARE_R2_SETUP.md

STORAGE_TYPE=local
# Pour la production avec R2 (souvent 0 €/mois) :
# STORAGE_TYPE=s3
# S3_BUCKET=votre-bucket-r2
# S3_REGION=auto
# S3_ACCESS_KEY=xxx
# S3_SECRET_KEY=xxx
# S3_ENDPOINT=https://<ACCOUNT_ID>.r2.cloudflarestorage.com
# S3_PUBLIC_BASE_URL=https://pub-xxx.r2.dev
#
# Pour AWS S3 :
# S3_BUCKET=votre-bucket
# S3_REGION=us-east-1
# S3_ACCESS_KEY=xxx
# S3_SECRET_KEY=xxx
```

### Étape 4 : Générer les Secrets JWT

**IMPORTANT** : Ne jamais utiliser les secrets par défaut !

```bash
# Dans votre terminal
openssl rand -base64 32  # Pour JWT_SECRET
openssl rand -base64 32  # Pour JWT_REFRESH_SECRET
```

Copiez les résultats dans les variables d'environnement sur Render.

### Étape 5 : Déployer

1. Render déploiera automatiquement tous les services
2. Surveillez les logs dans chaque service
3. Une fois "Live", votre application est accessible

## 📊 Suivi des Coûts

Avec votre plan Professional, vous avez :
- ✅ **500 GB de bandwidth inclus** - Suffisant pour la plupart des applications
- ✅ **500 minutes de pipeline gratuits/mois** - Pour les builds

**Coût estimé mensuel** (avec plan Starter pour tous les services) :
- Web Service : $7/mois
- PostgreSQL : $7/mois
- Redis : $7/mois
- **Total services** : $21/mois
- **Plan Professional** : $19/mois
- **Total estimé** : ~$40/mois

> 💡 **Astuce** : Surveillez votre utilisation dans **Billing** → **Unbilled Charges**

## 🔧 Optimisations pour votre Plan

### 1. Utiliser les Minutes de Pipeline

Vous avez 500 minutes gratuites/mois. Pour optimiser :
- Surveillez les temps de build dans **Build Pipeline**
- Si vous dépassez, considérez le tier **Performance** ($25/1000 min) pour des builds plus rapides

### 2. Utiliser le Bandwidth Inclus

Avec 500 GB inclus :
- Surveillez l'utilisation dans **Billing** → **Monthly Included Usage**
- Configurez un CDN si nécessaire pour réduire la consommation

### 3. Environnements de Preview

Profitez des **preview environments** pour tester avant de merger :
- Créez des branches pour tester
- Render créera automatiquement un environnement de preview
- Testez avant de merger dans main

## ✅ Checklist de Déploiement

- [ ] Repository connecté sur Render
- [ ] Blueprint créé avec `render.yaml`
- [ ] Services créés (Web Service, PostgreSQL, Redis)
- [ ] Plans vérifiés (Starter recommandé pour production)
- [ ] Variables d'environnement configurées
- [ ] Secrets JWT générés et configurés
- [ ] Build réussi
- [ ] Application "Live"
- [ ] Health check répond (`/api/health`)
- [ ] Formulaire testé
- [ ] Admin accessible
- [ ] Base de données vérifiée
- [ ] Custom domain configuré (optionnel)

## 🎉 Prêt à Déployer !

Votre configuration est optimisée pour votre plan Professional. Suivez les étapes ci-dessus et votre application sera en ligne en quelques minutes !

**Besoin d'aide ?** Consultez [RENDER.md](./RENDER.md) pour le guide complet.
