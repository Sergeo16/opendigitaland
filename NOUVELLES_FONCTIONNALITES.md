# Nouvelles fonctionnalités - Présentation entreprise & Contact

## Vue d'ensemble

La plateforme a été enrichie pour être plus convaincante auprès des visiteurs :

1. **Présentation entreprise** – Section détaillée avec nom, slogan, description, histoire, valeurs
2. **Réalisations / Portfolio** – Affichage des projets et réalisations
3. **Bloc contact** – Email, téléphone, WhatsApp, LinkedIn, adresse (selon configuration)
4. **Contrôle total par l'admin** – Chaque section et chaque canal de contact peut être affiché ou masqué

---

## Mise en place

### 1. Migration de la base de données

```bash
npx prisma migrate dev --name add_portfolio_and_settings
```

Ou si la migration existe déjà :

```bash
npx prisma migrate deploy
```

### 2. Génération du client Prisma

```bash
npx prisma generate
```

### 3. Seed (création des paramètres par défaut)

```bash
npm run seed
```

Cela crée les paramètres publics par défaut et une réalisation de démonstration.

---

## Interface Admin (Paramètres)

Accédez à **/ss91/settings** pour gérer :

### Onglet « Visibilités »
- **Présentation entreprise** – Afficher/masquer la section entreprise
- **Réalisations / Portfolio** – Afficher/masquer la section portfolio
- **Bloc contact** – Afficher/masquer la section contact
- **Fonctionnalités** – Section « Fonctionnalités »
- **Comment ça marche** – Section processus
- **Diagnostic équipe** – Section diagnostic

### Onglet « Entreprise »
- Nom, slogan, sous-titre
- Description (paragraphe principal)
- Histoire / approche (optionnel)
- Valeurs (une par ligne)
- URL image entreprise (optionnel)

### Onglet « Contact »
- **Email** – Adresse + case « Visible »
- **Téléphone** – Numéro pour appel direct + « Visible »
- **WhatsApp** – Numéro (format international, ex : 33612345678) + « Visible »
- **LinkedIn** – URL du profil + « Visible »
- **Adresse** – Adresse postale + « Visible »

### Onglet « Réalisations »
- **Ajouter** – Nouvelle réalisation (titre, description, catégorie, client, technologies, image, lien)
- **Modifier** – Changer le contenu ou la visibilité
- **Supprimer** – Supprimer une réalisation

---

## Ordre des sections sur la page d'accueil

1. Hero
2. Présentation entreprise (si visible)
3. Fonctionnalités (si visible)
4. Comment ça marche (si visible)
5. Réalisations (si visible et au moins 1 réalisation)
6. Contact (si visible)
7. Diagnostic équipe (si visible)

---

## Liens WhatsApp

Le numéro WhatsApp doit être au format international sans le `+` :
- France : `33612345678`
- Autres pays : indicatif + numéro sans espaces

---

## Traductions

Toutes les nouvelles sections sont disponibles en **français**, **anglais** et **chinois** (zh).
