# 🐳 Guide Docker - Open Digital Land

Guide complet pour utiliser Docker avec Open Digital Land.

## 📋 Prérequis

- Docker 20.10+ installé
- Docker Compose 2.0+ installé
- Ports 3000, 5432, 6379 disponibles

## 🚀 Démarrage rapide

### Commande tout-en-un (Accès réseau local)

```bash
docker-compose -f docker-compose.network.yml up --build
```

Cette commande unique :
1. ✅ Construit les images Docker
2. ✅ Démarre PostgreSQL, Redis et l'application
3. ✅ Exécute les migrations
4. ✅ Crée l'utilisateur admin
5. ✅ Rend l'app accessible sur le réseau local

### Accès

- **Local** : http://localhost:3000
- **Réseau** : http://VOTRE_IP:3000

Trouvez votre IP :
```bash
# macOS/Linux
ifconfig | grep "inet " | grep -v 127.0.0.1

# Windows
ipconfig
```

## 📁 Fichiers Docker

### `docker-compose.network.yml`
Configuration pour développement avec accès réseau (0.0.0.0:3000)

### `docker-compose.yml`
Configuration standard pour développement local

### `docker-compose.prod.yml`
Configuration optimisée pour la production

### `Dockerfile`
Image de production optimisée (multi-stage build)

### `Dockerfile.dev`
Image de développement avec hot-reload

## 🔧 Configuration

### Variables d'environnement

Créez un fichier `.env` à la racine :

```env
# Admin
ADMIN_EMAIL=admin@opendigitalland.com
ADMIN_PASSWORD=Admin123!@#

# JWT (Générez des secrets forts en production !)
JWT_SECRET=votre-secret-jwt-min-32-caracteres
JWT_REFRESH_SECRET=votre-secret-refresh-min-32-caracteres

# URL publique (remplacez par votre IP réseau si besoin)
NEXT_PUBLIC_APP_URL=http://192.168.1.100:3000
```

### Personnalisation des ports

Pour changer les ports, modifiez `docker-compose.network.yml` :

```yaml
services:
  app:
    ports:
      - "8080:3000"  # Accès sur port 8080 au lieu de 3000
```

## 📦 Commandes essentielles

### Démarrer

```bash
# Développement avec accès réseau
docker-compose -f docker-compose.network.yml up

# En arrière-plan
docker-compose -f docker-compose.network.yml up -d

# Production
docker-compose -f docker-compose.prod.yml up -d
```

### Arrêter

```bash
# Arrêter les containers
docker-compose -f docker-compose.network.yml down

# Arrêter et supprimer les volumes (⚠️ supprime les données)
docker-compose -f docker-compose.network.yml down -v
```

### Logs

```bash
# Tous les services
docker-compose -f docker-compose.network.yml logs -f

# Un service spécifique
docker-compose -f docker-compose.network.yml logs -f app
```

### Rebuild

```bash
# Rebuild complet
docker-compose -f docker-compose.network.yml up --build --force-recreate
```

### Accès aux containers

```bash
# Shell dans le container app
docker exec -it prospects_app sh

# Shell dans PostgreSQL
docker exec -it prospects_postgres psql -U prospects_user -d prospects_v2

# Redis CLI
docker exec -it prospects_redis redis-cli
```

## 🔍 Dépannage

### Port déjà utilisé

```bash
# Trouver le processus utilisant le port
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Arrêter le processus ou changer le port dans docker-compose
```

### Erreur de connexion à la base de données

```bash
# Vérifier que PostgreSQL est démarré
docker-compose -f docker-compose.network.yml ps

# Voir les logs PostgreSQL
docker-compose -f docker-compose.network.yml logs postgres
```

### Rebuild complet

```bash
# Supprimer tout et reconstruire
docker-compose -f docker-compose.network.yml down -v
docker-compose -f docker-compose.network.yml up --build
```

### Nettoyer Docker

```bash
# Supprimer les images non utilisées
docker image prune -a

# Supprimer tous les containers arrêtés
docker container prune

# Nettoyage complet (⚠️ attention)
docker system prune -a --volumes
```

## 📊 Volumes et données

### Volumes créés

- `postgres_data` : Base de données PostgreSQL
- `redis_data` : Cache Redis
- `uploads_data` : Fichiers uploadés

### Sauvegarder les données

```bash
# Sauvegarder PostgreSQL
docker exec prospects_postgres pg_dump -U prospects_user prospects_v2 > backup.sql

# Restaurer
docker exec -i prospects_postgres psql -U prospects_user prospects_v2 < backup.sql
```

### Accéder aux données

```bash
# Lister les volumes
docker volume ls

# Inspecter un volume
docker volume inspect prospects_v2_postgres_data

# Accéder aux fichiers uploadés
docker exec -it prospects_app ls -la /app/public/uploads
```

## 🌐 Accès réseau

### Configuration réseau

Le fichier `docker-compose.network.yml` configure l'application pour être accessible sur toutes les interfaces réseau (0.0.0.0).

### Accès depuis d'autres appareils

1. Trouvez l'IP de votre machine :
   ```bash
   ifconfig  # macOS/Linux
   ipconfig  # Windows
   ```

2. Assurez-vous que le firewall autorise le port 3000

3. Accédez depuis un autre appareil :
   ```
   http://VOTRE_IP:3000
   ```

### Sécurité réseau

⚠️ **Important** : En production, utilisez un reverse proxy (nginx, Traefik) et configurez HTTPS.

## 🏭 Production

### Checklist production

- [ ] Variables d'environnement configurées
- [ ] Secrets JWT générés (min 32 caractères)
- [ ] Mot de passe admin changé
- [ ] `NEXT_PUBLIC_APP_URL` configuré avec votre domaine
- [ ] Reverse proxy configuré (nginx/Traefik)
- [ ] HTTPS configuré (Let's Encrypt)
- [ ] Backups automatiques configurés
- [ ] Monitoring configuré

### Déploiement production

```bash
# 1. Configurez .env avec les valeurs de production
# 2. Lancez
docker-compose -f docker-compose.prod.yml up -d

# 3. Vérifiez les logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Optimisations production

- Utilisez un registry Docker privé
- Configurez des healthchecks
- Activez les logs rotatifs
- Configurez les limites de ressources
- Utilisez un réseau Docker personnalisé

## 📚 Ressources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Next.js Docker](https://nextjs.org/docs/deployment#docker-image)

---

**Développé avec ❤️ pour Open Digital Land**

