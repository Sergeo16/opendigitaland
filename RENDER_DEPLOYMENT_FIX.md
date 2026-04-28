# 🔧 Correction du Déploiement Render

## Problème Identifié

Le déploiement échoue car avec `output: 'standalone'` dans `next.config.js`, Next.js génère un fichier `server.js` dans `.next/standalone/`, mais le `startCommand` utilisait `npm start` qui exécute `next start`.

## Solution Appliquée

Le `startCommand` a été corrigé pour utiliser directement le serveur standalone :

```yaml
startCommand: npx prisma migrate deploy && node .next/standalone/server.js
```

## Vérification

### 1. Vérifier les Logs de Build

Dans Render Dashboard → `prospects-app` → **Logs**, vérifiez que :
- ✅ `npm ci` s'exécute sans erreur
- ✅ `npx prisma generate` génère le client Prisma
- ✅ `npm run build` crée le build standalone
- ✅ Le dossier `.next/standalone/` est créé avec `server.js`

### 2. Vérifier les Logs de Démarrage

Après le build, vérifiez que :
- ✅ `npx prisma migrate deploy` exécute les migrations
- ✅ `node .next/standalone/server.js` démarre le serveur
- ✅ Le serveur écoute sur le port configuré (généralement 3000)

### 3. Erreurs Courantes

#### Erreur : "Cannot find module .next/standalone/server.js"

**Cause** : Le build standalone n'a pas été créé correctement.

**Solution** :
1. Vérifiez que `output: 'standalone'` est dans `next.config.js`
2. Vérifiez les logs de build pour voir si le build a réussi
3. Assurez-vous que toutes les dépendances sont installées

#### Erreur : "Prisma Client not generated"

**Cause** : Le client Prisma n'a pas été généré avant le build.

**Solution** : Le `buildCommand` inclut déjà `npx prisma generate`, mais vérifiez les logs.

#### Erreur : "Database connection failed"

**Cause** : Les migrations échouent ou la connexion à la base de données échoue.

**Solution** :
1. Vérifiez que `DATABASE_URL` est correctement configuré
2. Vérifiez que la base de données `prospects-db` est "Available"
3. Vérifiez les logs de migration

## Alternative : Désactiver Standalone (si problème persiste)

Si le mode standalone cause toujours des problèmes, vous pouvez le désactiver pour Render :

### Option 1 : Créer next.config.render.js

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Pas de output: 'standalone' pour Render
  compress: true,
  poweredByHeader: false,
  // ... reste de la config
};

module.exports = nextConfig;
```

Puis modifier le buildCommand :
```yaml
buildCommand: cp next.config.render.js next.config.js && npm ci && npx prisma generate && npm run build
startCommand: npx prisma migrate deploy && npm start
```

### Option 2 : Modifier next.config.js conditionnellement

```javascript
const nextConfig = {
  reactStrictMode: true,
  // Désactiver standalone sur Render
  ...(process.env.RENDER ? {} : { output: 'standalone' }),
  // ... reste de la config
};
```

## ✅ Configuration Actuelle (Corrigée)

Le fichier `render.yaml` utilise maintenant :
- ✅ `buildCommand: npm ci && npx prisma generate && npm run build`
- ✅ `startCommand: npx prisma migrate deploy && node .next/standalone/server.js`

Cette configuration devrait fonctionner avec le mode standalone de Next.js.

## 🚀 Prochaines Étapes

1. **Commitez et poussez** le fichier corrigé :
   ```bash
   git add render.yaml
   git commit -m "Fix startCommand for Next.js standalone mode"
   git push origin main
   ```

2. **Sur Render** :
   - Le Blueprint se synchronisera automatiquement
   - Ou cliquez sur "Manual sync" dans le Blueprint
   - Surveillez les logs de déploiement

3. **Vérifiez les logs** :
   - Build : Vérifiez que `.next/standalone/server.js` est créé
   - Start : Vérifiez que le serveur démarre correctement

## 📞 Si le Problème Persiste

1. Consultez les **logs complets** dans Render Dashboard
2. Vérifiez que toutes les **variables d'environnement** sont configurées
3. Vérifiez que la **base de données** et **Redis** sont "Available"
4. Consultez [RENDER_TROUBLESHOOTING.md](./RENDER_TROUBLESHOOTING.md) pour plus d'aide
