#!/bin/sh

echo "⏳ Attente de PostgreSQL..."
# Attendre que PostgreSQL soit prêt avec pg_isready
MAX_RETRIES=30
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  # Vérifier que PostgreSQL est prêt (sans spécifier de base, car elle peut ne pas exister encore)
  if pg_isready -h postgres -U prospects_user >/dev/null 2>&1; then
    echo "✅ PostgreSQL est prêt !"
    break
  fi
  RETRY_COUNT=$((RETRY_COUNT + 1))
  echo "⏳ En attente de PostgreSQL... ($RETRY_COUNT/$MAX_RETRIES)"
  sleep 2
done

if [ $RETRY_COUNT -eq $MAX_RETRIES ]; then
  echo "⚠️  Timeout en attendant PostgreSQL, continuation quand même..."
fi

echo "📦 Exécution des migrations..."
npx prisma migrate dev --name init || npx prisma migrate deploy || true

echo "🌱 Seed de la base de données..."
npm run seed || true

echo "🚀 Démarrage application..."
npm run dev:network
