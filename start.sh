#!/bin/bash

# 🚀 Open Digital Land - Commande unique de démarrage
# Lance l'application complète avec Docker (PostgreSQL + Redis + App)
# Accessible sur le réseau local (0.0.0.0:3000)

set -e

echo "╔════════════════════════════════════════════════════════╗"
echo "║     💎 Open Digital Land - Démarrage automatique              ║"
echo "╚════════════════════════════════════════════════════════╝"
echo ""

# Vérifier Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé."
    echo "   Installez Docker depuis: https://www.docker.com/get-started"
    exit 1
fi

# Vérifier Docker Compose
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose n'est pas installé."
    exit 1
fi

# Détecter l'IP locale
echo "📍 Détection de l'IP locale..."
if [[ "$OSTYPE" == "darwin"* ]]; then
    IP=$(ifconfig | grep "inet " | grep -v 127.0.0.1 | awk '{print $2}' | head -n 1)
elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
    IP=$(hostname -I | awk '{print $1}')
else
    IP="localhost"
fi

if [ -z "$IP" ]; then
    IP="localhost"
fi

echo "✅ IP locale: $IP"
echo ""

# Afficher les informations d'accès
echo "🌐 L'application sera accessible sur:"
echo "   • Local:    http://localhost:3000"
echo "   • Réseau:   http://$IP:3000"
echo ""
echo "🔐 Identifiants admin (par défaut):"
echo "   • Email:    admin@opendigitalland.com"
echo "   • Mot de passe: Admin123!@#"
echo ""
echo "⚠️  Changez ces identifiants en production !"
echo ""

# Vérifier et nettoyer les containers existants
EXISTING_CONTAINERS=$(docker ps -a --filter "name=prospects_" --format "{{.Names}}" 2>/dev/null || true)

if [ ! -z "$EXISTING_CONTAINERS" ]; then
    echo "⚠️  Des containers existants détectés."
    echo "$EXISTING_CONTAINERS" | while read container; do
        if [ ! -z "$container" ]; then
            echo "   • $container"
        fi
    done
    read -p "Voulez-vous les supprimer et redémarrer ? (o/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Oo]$ ]]; then
        echo "🛑 Arrêt et suppression des containers existants..."
        # Arrêter et supprimer avec docker-compose
        docker-compose -f docker-compose.network.yml down -v 2>/dev/null || docker compose -f docker-compose.network.yml down -v 2>/dev/null || true
        # Supprimer manuellement les containers restants
        echo "$EXISTING_CONTAINERS" | while read container; do
            if [ ! -z "$container" ]; then
                docker rm -f "$container" 2>/dev/null || true
            fi
        done
        echo "✅ Containers nettoyés."
    else
        echo "ℹ️  Utilisation des containers existants."
        echo "   Si vous avez des erreurs, arrêtez-les manuellement avec:"
        echo "   docker-compose -f docker-compose.network.yml down"
        exit 0
    fi
fi

echo "🐳 Démarrage des services Docker..."
echo "   (PostgreSQL + Redis + Application Next.js)"
echo ""

# Démarrer avec docker-compose ou docker compose
if command -v docker-compose &> /dev/null; then
    docker-compose -f docker-compose.network.yml up --build
elif docker compose version &> /dev/null; then
    docker compose -f docker-compose.network.yml up --build
else
    echo "❌ Impossible de trouver docker-compose"
    exit 1
fi
