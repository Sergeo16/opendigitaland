# 📊 Plans Render - Guide des Nouveaux Plans PostgreSQL

Render a mis à jour son système de plans pour PostgreSQL. Les anciens plans (`starter`, `standard`) ne sont plus disponibles.

## 🆕 Nouveaux Plans PostgreSQL

### Plan Gratuit (`free`)

```yaml
databases:
  - name: prospects-db
    plan: free
    region: oregon
```

**Caractéristiques :**
- ✅ **Storage** : 1 GB fixe (non configurable)
- ⚠️ **Expiration** : Expire 30 jours après création
- ⚠️ **Limitations** : 
  - Un seul database gratuit par workspace
  - Pas de backups
  - Peut être redémarré à tout moment
- 💰 **Coût** : Gratuit
- 🎯 **Usage** : Test, développement, projets personnels

### Plans Basic (Recommandé pour Production)

#### Basic-256mb
```yaml
databases:
  - name: prospects-db
    plan: basic-256mb
    diskSizeGB: 10
```

- **Compute** : 0.1 CPU / 256 MB RAM
- **Storage** : Minimum 10 GB (incréments de 5 GB)
- **Coût** : ~$7-10/mois (selon storage)

#### Basic-1gb ⭐ (Recommandé)
```yaml
databases:
  - name: prospects-db
    plan: basic-1gb
    diskSizeGB: 10
```

- **Compute** : 1 CPU / 1 GB RAM
- **Storage** : Minimum 10 GB (incréments de 5 GB)
- **Features** : Point-in-time recovery, read replicas (si ≥10 GB)
- **Coût** : ~$10-15/mois (selon storage)
- **Usage** : Production pour petites à moyennes applications

#### Basic-4gb
```yaml
databases:
  - name: prospects-db
    plan: basic-4gb
    diskSizeGB: 20
```

- **Compute** : 2 CPUs / 4 GB RAM
- **Storage** : Minimum 10 GB (incréments de 5 GB)
- **Coût** : ~$20-30/mois (selon storage)
- **Usage** : Applications plus grandes

### Plans Pro (Pour Production Avancée)

#### Pro-4gb
```yaml
databases:
  - name: prospects-db
    plan: pro-4gb
    diskSizeGB: 10
```

- **Compute** : 1 CPU / 4 GB RAM
- **Features** : Haute disponibilité disponible
- **Coût** : ~$15-20/mois (selon storage)

#### Pro-8gb, Pro-16gb, etc.
Plans avec plus de ressources pour applications très exigeantes.

## 📝 Configuration dans render.yaml

### Version Production (Recommandée)

```yaml
databases:
  - name: prospects-db
    databaseName: prospects_v2
    user: prospects_user
    plan: basic-1gb
    diskSizeGB: 10
    region: oregon
```

**Coût estimé** : ~$10-15/mois

### Version Gratuite (Pour Tester)

```yaml
databases:
  - name: prospects-db
    databaseName: prospects_v2
    user: prospects_user
    plan: free
    region: oregon
```

**Note** : Expire après 30 jours, upgrade requis pour garder les données.

## 💡 Recommandations

### Pour Tester / Développement
- Utilisez `plan: free`
- ⚠️ N'oubliez pas d'upgrader avant l'expiration (30 jours)

### Pour Production (Petite/Moyenne)
- Utilisez `plan: basic-1gb` avec `diskSizeGB: 10`
- Bon équilibre prix/performance
- Backups inclus

### Pour Production (Grande)
- Utilisez `plan: basic-4gb` ou `pro-4gb`
- Plus de ressources, haute disponibilité disponible

## 🔄 Migration depuis Anciens Plans

Si vous aviez un ancien plan `starter` :
- **Équivalent** : `basic-1gb` avec `diskSizeGB: 10`
- **Coût similaire** : ~$10-15/mois

Si vous aviez un ancien plan `standard` :
- **Équivalent** : `basic-4gb` ou `pro-4gb`
- **Coût similaire** : ~$20-30/mois

## 📊 Comparaison Rapide

| Plan | CPU | RAM | Storage Min | Coût/mois | Usage |
|------|-----|-----|-------------|-----------|-------|
| **free** | - | - | 1 GB fixe | $0 | Test |
| **basic-256mb** | 0.1 | 256 MB | 10 GB | ~$7-10 | Dev |
| **basic-1gb** ⭐ | 1 | 1 GB | 10 GB | ~$10-15 | Production |
| **basic-4gb** | 2 | 4 GB | 10 GB | ~$20-30 | Production+ |
| **pro-4gb** | 1 | 4 GB | 10 GB | ~$15-20 | Production HA |

## 🔗 Ressources

- [Documentation Render PostgreSQL](https://render.com/docs/postgresql-refresh)
- [Blueprint YAML Reference](https://render.com/docs/blueprint-spec)
