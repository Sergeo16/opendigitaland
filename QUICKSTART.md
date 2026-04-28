# 🚀 Guide de Démarrage Rapide - Open Digital Land

## Une seule commande pour tout lancer

### Prérequis

- Docker installé ([Télécharger Docker](https://www.docker.com/get-started))
- Docker Compose (inclus avec Docker Desktop)

### Démarrage

```bash
# macOS / Linux
./start.sh

# Windows
start.bat
```

**C'est tout !** 🎉

## Ce qui se passe

Le script `start.sh` / `start.bat` va automatiquement :

1. ✅ Vérifier que Docker est installé
2. ✅ Détecter votre IP locale
3. ✅ Démarrer PostgreSQL (base de données)
4. ✅ Démarrer Redis (cache/queue)
5. ✅ Démarrer l'application Next.js
6. ✅ Exécuter les migrations de base de données
7. ✅ Créer l'utilisateur admin
8. ✅ Afficher les URLs d'accès

## Accès à l'application

Une fois démarré, vous verrez :

```
🌐 L'application sera accessible sur:
   • Local:    http://localhost:3000
   • Réseau:   http://192.168.1.100:3000

🔐 Identifiants admin (par défaut):
   • Email:    admin@opendigitalland.com
   • Mot de passe: Admin123!@#
```

### Accès local

Ouvrez votre navigateur et allez sur : **http://localhost:3000**

### Accès depuis un autre appareil sur le réseau

1. Notez l'IP affichée (ex: `192.168.1.100`)
2. Depuis un autre appareil sur le même réseau, ouvrez : **http://192.168.1.100:3000**

## Arrêter l'application

Appuyez sur `Ctrl+C` dans le terminal, ou :

```bash
docker-compose -f docker-compose.network.yml down
```

## Dépannage

### Docker n'est pas installé

Téléchargez et installez Docker Desktop :
- **macOS** : https://www.docker.com/products/docker-desktop
- **Windows** : https://www.docker.com/products/docker-desktop
- **Linux** : https://docs.docker.com/engine/install/

### Port déjà utilisé

Si le port 3000 est déjà utilisé, modifiez `docker-compose.network.yml` :

```yaml
ports:
  - "8080:3000"  # Changez 3000 en 8080
```

Puis accédez à http://localhost:8080

### Erreur de permissions (Linux)

```bash
sudo usermod -aG docker $USER
# Puis reconnectez-vous
```

### Voir les logs

```bash
docker-compose -f docker-compose.network.yml logs -f
```

## Prochaines étapes

1. ✅ L'application est lancée
2. 🌐 Accédez à http://localhost:3000
3. 📝 Testez le formulaire public sur `/submit`
4. 🔐 Connectez-vous à l'admin sur `/ss91/login`
5. 📚 Consultez le [README.md](./README.md) pour plus de détails

---

**Besoin d'aide ?** Consultez le [README.md](./README.md) ou le [DOCKER.md](./DOCKER.md)

