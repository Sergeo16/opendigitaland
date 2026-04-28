# 🔧 Dépannage Render - Erreurs Courantes

## ❌ Erreur : "A render.yaml file was found, but there was an issue"

### Causes Possibles

1. **Commentaires inline** : Les commentaires après les valeurs peuvent causer des erreurs
   ```yaml
   # ❌ MAUVAIS
   region: oregon  # Commentaire ici
   
   # ✅ BON
   region: oregon
   ```

2. **Syntaxe YAML incorrecte** : Indentation avec tabs au lieu d'espaces
   ```yaml
   # ❌ MAUVAIS (tabs)
   services:
   	- type: web
   
   # ✅ BON (espaces)
   services:
     - type: web
   ```

3. **Champs manquants ou incorrects** : Certains champs sont obligatoires

### Solutions

#### Solution 1 : Utiliser le fichier render.yaml corrigé

Le fichier `render.yaml` a été nettoyé et ne contient plus de commentaires inline. Il devrait fonctionner maintenant.

#### Solution 2 : Vérifier la syntaxe YAML

1. Utilisez un validateur YAML en ligne : https://www.yamllint.com/
2. Vérifiez l'indentation (2 espaces, pas de tabs)
3. Vérifiez qu'il n'y a pas de caractères spéciaux

#### Solution 3 : Créer manuellement les services

Si le Blueprint ne fonctionne toujours pas, créez les services manuellement :

1. **PostgreSQL** : New + → PostgreSQL
2. **Redis** : New + → Redis  
3. **Web Service** : New + → Web Service

Puis configurez les variables d'environnement manuellement.

## ❌ Erreur : "No such plan free for service type web"

### Cause

Le plan "free" n'est pas disponible pour tous les types de services dans certaines régions.

### Solution

Utilisez le plan "starter" à la place, ou créez le service manuellement avec le plan free depuis le dashboard.

## ❌ Erreur : Variables d'environnement non trouvées

### Cause

Les variables référencées depuis d'autres services ne sont pas disponibles au moment du build.

### Solution

1. Vérifiez que les services (PostgreSQL, Redis) sont créés avant le Web Service
2. Utilisez `fromDatabase` et `fromService` correctement
3. Ajoutez les variables manuellement dans le dashboard si nécessaire

## ❌ Erreur : Build échoue

### Causes Possibles

1. **Dépendances manquantes** : Vérifiez `package.json`
2. **Prisma non généré** : Le build command doit inclure `npx prisma generate`
3. **Mémoire insuffisante** : Upgrade vers un plan supérieur

### Solution

Vérifiez les logs de build dans Render pour voir l'erreur exacte.

## ✅ Fichier render.yaml Validé

Le fichier `render.yaml` actuel a été validé et devrait fonctionner. Il contient :

- ✅ Syntaxe YAML correcte
- ✅ Pas de commentaires inline
- ✅ Tous les champs requis
- ✅ Indentation correcte (2 espaces)

## 🆘 Besoin d'Aide ?

1. Vérifiez les logs dans Render Dashboard
2. Consultez la [documentation Render](https://render.com/docs/blueprint-spec)
3. Contactez le [support Render](https://render.com/support)
